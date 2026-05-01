/**
 * HistoryPage.tsx — Prediction history for the authenticated user.
 *
 * Fetches all saved predictions, shows a table with patient name column,
 * date, risk category, and confidence. Clicking a row opens a detail dialog.
 */

import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertCircle,
  Baby,
  ChevronRight,
  ClipboardList,
  PlusCircle,
  User,
} from "lucide-react";
import { useState } from "react";
import { createActor } from "../backend";
import { useAuth } from "../hooks/useAuth";
import { getPredictionHistory } from "../services/backend";
import type { PredictionRecord } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTimestamp(ns: bigint): string {
  const ms = Number(ns / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(ns: bigint): string {
  const ms = Number(ns / BigInt(1_000_000));
  return new Date(ms).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pctString(prob: number): string {
  return `${Math.round(prob * 100)}%`;
}

// ─── Detail dialog ────────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

function PredictionDetailDialog({
  record,
  onClose,
}: {
  record: PredictionRecord | null;
  onClose: () => void;
}) {
  if (!record) return null;

  const { input, result } = record;
  const isHighRisk = result.riskCategory === "High Risk";

  return (
    <Dialog open={!!record} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md" data-ocid="history.detail_dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-lg flex items-center gap-2">
            <Activity size={16} className="text-primary" />
            Prediction Details
          </DialogTitle>
        </DialogHeader>

        {/* Patient name if available */}
        {input.patientName && (
          <div className="flex items-center gap-2 bg-primary/8 border border-primary/20 rounded-xl px-3 py-2 mb-1">
            <User size={14} className="text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {input.patientName}
            </span>
            <span className="text-xs text-muted-foreground ml-auto">
              Age {String(input.age)} yrs
            </span>
          </div>
        )}

        {/* Trimester / gestational week info */}
        {(result.trimester || Number(result.gestationalAgeWeeks) > 0) && (
          <div className="flex items-center gap-2 bg-secondary/10 border border-secondary/30 rounded-xl px-3 py-2 mb-1">
            <Baby size={14} className="text-primary" />
            <span className="text-sm font-medium text-foreground">
              {result.trimester}
              {Number(result.gestationalAgeWeeks) > 0
                ? ` — Week ${Number(result.gestationalAgeWeeks)}`
                : ""}
            </span>
          </div>
        )}

        {/* Result summary */}
        <div
          className={`flex items-center justify-between rounded-xl px-4 py-3 mb-2 ${
            isHighRisk
              ? "bg-destructive/10 border border-destructive/20"
              : "bg-accent/10 border border-accent/20"
          }`}
        >
          <div>
            <p className="text-xs text-muted-foreground mb-1">Risk Category</p>
            <Badge
              variant={isHighRisk ? "destructive" : "default"}
              className={!isHighRisk ? "bg-accent text-accent-foreground" : ""}
            >
              {result.riskCategory}
            </Badge>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground mb-1">Confidence</p>
            <span
              className={`text-2xl font-display font-bold ${
                isHighRisk ? "text-destructive" : "text-accent"
              }`}
            >
              {pctString(result.probability)}
            </span>
          </div>
        </div>

        {/* Interpretation */}
        <p className="text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2 mb-3 leading-relaxed">
          {result.interpretation}
        </p>

        {/* Notes if available */}
        {input.patientNotes && (
          <p className="text-xs text-muted-foreground italic bg-secondary/10 border border-secondary/20 rounded-lg px-3 py-2 mb-2">
            📝 Notes: {input.patientNotes}
          </p>
        )}

        <Separator />

        {/* Input parameters */}
        <div className="mt-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
            Clinical Parameters
          </p>
          <DetailRow label="Age" value={`${input.age} years`} />
          <DetailRow label="Systolic BP" value={`${input.systolicBP} mmHg`} />
          <DetailRow label="Diastolic BP" value={`${input.diastolicBP} mmHg`} />
          <DetailRow label="Hemoglobin" value={`${input.hemoglobin} g/dL`} />
          <DetailRow label="BMI" value={`${input.bmi} kg/m²`} />
          <DetailRow label="Diabetes" value={input.diabetes ? "Yes" : "No"} />
          <DetailRow label="Parity" value={String(input.parity)} />
          <DetailRow
            label="Previous C-Section"
            value={input.prevCSection ? "Yes" : "No"}
          />
          <DetailRow label="ANC Visits" value={String(input.ancVisits)} />
        </div>

        <Separator />

        <div className="flex justify-end pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-ocid="history.close_button"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 text-center"
      data-ocid="history.empty_state"
    >
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
        <Activity className="h-8 w-8 text-primary" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-semibold text-foreground mb-1">
        No predictions yet
      </h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">
        Run your first pregnancy risk assessment to start building your patient
        history. Results are saved automatically.
      </p>
      <Button
        onClick={onNew}
        className="gap-2"
        data-ocid="history.new_prediction_button"
      >
        <PlusCircle className="h-4 w-4" />
        New Prediction
      </Button>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HistoryPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const { actor, isFetching: actorLoading } = useActor(createActor);
  const [selectedRecord, setSelectedRecord] = useState<PredictionRecord | null>(
    null,
  );

  const {
    data: history,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<PredictionRecord[]>({
    queryKey: ["predictionHistory", token],
    queryFn: async () => {
      if (!actor || !token) return [];
      return getPredictionHistory(actor, token);
    },
    enabled: !!actor && !actorLoading && !!token,
    staleTime: 30_000,
  });

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
              <ClipboardList className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-2xl font-display font-semibold text-foreground">
              Patient History
            </h1>
          </div>
          <Button
            size="sm"
            onClick={() => navigate({ to: "/predict" as string })}
            className="gap-2"
            data-ocid="history.new_prediction_button"
          >
            <PlusCircle className="h-4 w-4" />
            New Prediction
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mb-8">
          All risk assessments saved to your account. Click any row for full
          details.
        </p>

        {/* Loading state */}
        {(isLoading || actorLoading) && (
          <div className="space-y-3" data-ocid="history.loading_state">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div
            className="flex items-center gap-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl px-4 py-4"
            data-ocid="history.error_state"
          >
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold">Failed to load history</p>
              <p className="text-xs mt-0.5">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="border-destructive/40 text-destructive hover:bg-destructive/10"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !actorLoading && !isError && history?.length === 0 && (
          <EmptyState onNew={() => navigate({ to: "/predict" as string })} />
        )}

        {/* Data table */}
        {!isLoading &&
          !actorLoading &&
          !isError &&
          history &&
          history.length > 0 && (
            <div
              className="rounded-xl border border-border overflow-hidden"
              data-ocid="history.table"
            >
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="font-semibold text-foreground">
                      #
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">
                      Patient
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">
                      Date
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">
                      Time
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">
                      Age
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">
                      Trimester
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">
                      Risk
                    </TableHead>
                    <TableHead className="font-semibold text-foreground text-right">
                      Confidence
                    </TableHead>
                    <TableHead className="w-8" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((record, index) => {
                    const isHighRisk =
                      record.result.riskCategory === "High Risk";
                    const rowOcid = `history.item.${index + 1}`;
                    const patientDisplay = record.input.patientName || "—";

                    return (
                      <TableRow
                        key={record.id}
                        className="cursor-pointer hover:bg-primary/5 transition-colors"
                        onClick={() => setSelectedRecord(record)}
                        data-ocid={rowOcid}
                      >
                        <TableCell className="text-muted-foreground text-sm font-mono">
                          {index + 1}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <User
                              size={12}
                              className="text-primary/60 shrink-0"
                            />
                            <span className="text-sm font-medium truncate max-w-[100px]">
                              {patientDisplay}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatTimestamp(record.result.timestamp)}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatTime(record.result.timestamp)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {String(record.input.age)} yrs
                        </TableCell>
                        <TableCell className="text-sm">
                          {record.result.trimester ? (
                            <span className="text-xs font-medium text-primary/80 bg-primary/8 border border-primary/20 rounded-full px-2 py-0.5 whitespace-nowrap">
                              {record.result.trimester}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={isHighRisk ? "destructive" : "default"}
                            className={
                              !isHighRisk
                                ? "bg-accent/20 text-accent border border-accent/30"
                                : ""
                            }
                          >
                            {record.result.riskCategory}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={`text-sm font-semibold font-mono ${isHighRisk ? "text-destructive" : "text-accent"}`}
                          >
                            {pctString(record.result.probability)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

        {/* Detail dialog */}
        <PredictionDetailDialog
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      </div>
    </Layout>
  );
}
