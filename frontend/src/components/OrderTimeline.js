import { Check, AlertTriangle, XCircle } from "lucide-react";

const STAGES = [
  "Application Created",
  "Documents Submitted",
  "Payment Successful",
  "KYC Verification",
  "CA Submission",
  "CA Verification",
  "DSC Processing",
  "DSC Issued",
  "Token Dispatched",
  "Delivered",
  "Completed",
];

const REFUND_STAGES = [
  "Application Created",
  "Payment Successful",
  "Refunded",
];

export const OrderTimeline = ({ currentStage, orderStatus, paymentStatus }) => {
  const isRefunded =
    orderStatus === "Refunded" ||
    paymentStatus === "Refunded" ||
    currentStage === "Refunded";

  if (isRefunded) {
    return (
      <ol className="relative space-y-0" data-testid="order-timeline">
        {REFUND_STAGES.map((s, i) => {
          const isLast = i === REFUND_STAGES.length - 1;
          return (
            <li key={s} className="flex gap-3 pb-5 last:pb-0 relative">
              {!isLast && (
                <span className="absolute left-[13px] top-7 h-full w-0.5 bg-purple-500" />
              )}
              <span
                className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                  isLast
                    ? "bg-rose-600 border-rose-600 text-white"
                    : "bg-purple-600 border-purple-600 text-white"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <div className="pt-0.5">
                <p className={`text-sm font-semibold ${isLast ? "text-rose-700" : "text-navy-900"}`}>{s}</p>
                {isLast && <p className="text-xs text-rose-600">Refund processed</p>}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const isPaymentFailed =
    currentStage === "Payment Unsuccessful" ||
    orderStatus === "Payment Failed" ||
    paymentStatus === "Payment Failed" ||
    paymentStatus === "Payment Dropped";

  const needsReupload =
    currentStage === "Re-upload Document Required" ||
    orderStatus === "Re-upload Required" ||
    orderStatus === "Documents Rejected";

  const paymentDone = paymentStatus === "Payment Successful";

  let stageList = STAGES;
  if (isPaymentFailed) {
    stageList = [
      "Application Created",
      "Documents Submitted",
      "Payment Unsuccessful",
      ...STAGES.slice(3),
    ];
  } else if (needsReupload) {
    stageList = [
      "Application Created",
      "Documents Submitted",
      "Payment Successful",
      "Re-upload Document Required",
      ...STAGES.slice(3),
    ];
  }

  let activeIdx;
  if (isPaymentFailed) {
    activeIdx = 2;
  } else if (needsReupload) {
    activeIdx = 3;
  } else {
    const idx = stageList.indexOf(currentStage);
    activeIdx = idx === -1 ? 0 : idx;
  }

  return (
    <ol className="relative space-y-0" data-testid="order-timeline">
      {stageList.map((s, i) => {
        const isReuploadStep = s === "Re-upload Document Required";
        const isPaymentFailedStep = s === "Payment Unsuccessful";
        const isPaidStepAlreadyDone = s === "Payment Successful" && paymentDone && !needsReupload && !isPaymentFailed;

        const done = i < activeIdx || (isPaidStepAlreadyDone && activeIdx < 2);
        const current = i === activeIdx && !done;

        return (
          <li key={s} className="flex gap-3 pb-5 last:pb-0 relative">
            {i < stageList.length - 1 && (
              <span className={`absolute left-[13px] top-7 h-full w-0.5 ${done ? "bg-purple-500" : "bg-slate-200"}`} />
            )}
            <span
              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                done
                  ? "bg-purple-600 border-purple-600 text-white"
                  : current && (isReuploadStep || isPaymentFailedStep)
                  ? "bg-rose-50 border-rose-500 text-rose-600"
                  : current
                  ? "bg-white border-purple-600 text-purple-600"
                  : "bg-white border-slate-300 text-slate-400"
              }`}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" />
              ) : current && isPaymentFailedStep ? (
                <XCircle className="h-3.5 w-3.5" />
              ) : current && isReuploadStep ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                i + 1
              )}
            </span>
            <div className="pt-0.5">
              <p
                className={`text-sm font-semibold ${
                  current && (isReuploadStep || isPaymentFailedStep)
                    ? "text-rose-700"
                    : current
                    ? "text-purple-700"
                    : done
                    ? "text-navy-900"
                    : "text-slate-400"
                }`}
              >
                {s}
              </p>
              {current && (
                <p className={`text-xs ${isReuploadStep || isPaymentFailedStep ? "text-rose-600" : "text-slate-500"}`}>
                  {isPaymentFailedStep
                    ? "Payment not completed"
                    : isReuploadStep
                    ? "Action required: please re-upload documents"
                    : "In progress"}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
