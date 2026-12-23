import React from "react";
import { formatExactPKR } from "@/lib/utils";
import { Info, CheckCircle2 } from "lucide-react";

interface SchoolFeeItem {
  id: string;
  gradeLevel: string;
  annualTuition: number;
  admissionFee: number;
  securityDeposit: number;
  transportationAnnual?: number | null;
  mealsAnnual?: number | null;
  feeFrequency: string;
  notes?: string | null;
}

interface FeeTableProps {
  fees: SchoolFeeItem[];
}

export function FeeTable({ fees }: FeeTableProps) {
  if (!fees || fees.length === 0) {
    return (
      <div className="bg-ivory-50 rounded-2xl p-6 border border-ivory-300 text-xs text-charcoal-600">
        Fee schedule is currently under institutional review or available upon confidential inquiry.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Informational callout */}
      <div className="flex items-start gap-2.5 bg-forest-50 border border-forest-200 rounded-xl p-3 text-xs text-forest-900">
        <Info className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          <strong>PEIRA & Provincial Fee Transparency (PKR):</strong> Figures reflect approved schedules verified by SchoolDekho. All one-time charges, security dues, and quarterly installments are disclosed without hidden campus levies.
        </p>
      </div>

      {/* Desktop / Tablet Table */}
      <div className="overflow-x-auto rounded-2xl border border-ivory-300 bg-ivory-50 shadow-subtle">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-ivory-200/80 text-charcoal-700 font-semibold border-b border-ivory-300 uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">Grade / Cohort</th>
              <th className="py-3.5 px-4">Annual Tuition (PKR)</th>
              <th className="py-3.5 px-4">Admission Fee (One-Time)</th>
              <th className="py-3.5 px-4">Security (Refundable)</th>
              <th className="py-3.5 px-4">Transport / yr</th>
              <th className="py-3.5 px-4">Billing Cycle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-200">
            {fees.map((f) => (
              <tr key={f.id} className="hover:bg-ivory-100 transition-colors">
                <td className="py-3.5 px-4 font-semibold text-charcoal-900">
                  {f.gradeLevel}
                  {f.notes && (
                    <span className="block text-[10px] text-charcoal-500 font-normal mt-0.5">
                      {f.notes}
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4 font-bold text-forest-900">
                  {formatExactPKR(f.annualTuition)}
                </td>
                <td className="py-3.5 px-4 text-charcoal-700">
                  {f.admissionFee ? formatExactPKR(f.admissionFee) : "—"}
                </td>
                <td className="py-3.5 px-4 text-charcoal-700">
                  {f.securityDeposit ? formatExactPKR(f.securityDeposit) : "—"}
                </td>
                <td className="py-3.5 px-4 text-charcoal-700">
                  {f.transportationAnnual ? formatExactPKR(f.transportationAnnual) : "Optional / Zone-based"}
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ivory-200 text-charcoal-800">
                    {f.feeFrequency}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
