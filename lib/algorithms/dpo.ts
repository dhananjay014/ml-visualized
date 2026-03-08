/**
 * DPO (Direct Preference Optimization) loss computation with step-by-step intermediates.
 * Pure algorithm logic — no React/UI code.
 */

/**
 * Compute the DPO loss with all intermediate values exposed.
 *
 * Verification example:
 *   piThetaWin=0.04, piRefWin=0.03, piThetaLose=0.02, piRefLose=0.05, beta=0.1
 *   logRatioWin  = ln(0.04/0.03) ≈ 0.2877
 *   logRatioLose = ln(0.02/0.05) ≈ -0.9163
 *   difference   ≈ 1.2040
 *   scaled       ≈ 0.1204
 *   sigmoid      ≈ 0.5300
 *   loss         ≈ -ln(0.5300) ≈ 0.6349
 */
export function computeDPOLoss(
  piThetaWin: number,
  piRefWin: number,
  piThetaLose: number,
  piRefLose: number,
  beta: number
): {
  logRatioWin: number;
  logRatioLose: number;
  difference: number;
  scaledDifference: number;
  sigmoidValue: number;
  loss: number;
  implicitRewardWin: number;
  implicitRewardLose: number;
} {
  const logRatioWin = Math.log(piThetaWin / piRefWin);
  const logRatioLose = Math.log(piThetaLose / piRefLose);
  const difference = logRatioWin - logRatioLose;
  const scaledDifference = beta * difference;
  const sigmoidValue = 1 / (1 + Math.exp(-scaledDifference));
  const loss = -Math.log(sigmoidValue);
  const implicitRewardWin = beta * logRatioWin;
  const implicitRewardLose = beta * logRatioLose;

  return {
    logRatioWin,
    logRatioLose,
    difference,
    scaledDifference,
    sigmoidValue,
    loss,
    implicitRewardWin,
    implicitRewardLose,
  };
}
