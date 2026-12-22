package expo.modules.gamevibration

import android.content.Context
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val STRONGEST = 255

/**
 * ブロックが壊れたときの振動。
 * React Nativeの振動は用途を伝えないため、短いものは「触れたときの振動」とみなされ、
 * 端末でそれを切っていると止められる。ここでは遊びの振動だと伝える。
 */
class GameVibrationModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("GameVibration")

    Function("vibrate") { ms: Int ->
      val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
      if (vibrator != null && vibrator.hasVibrator() && ms > 0) vibrator.buzz(ms.toLong())
    }
  }

  @Suppress("DEPRECATION") // 古いAndroidでは、今は非推奨の呼び方しかない
  private fun Vibrator.buzz(ms: Long) = when {
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ->
      vibrate(VibrationEffect.createOneShot(ms, STRONGEST), VibrationAttributes.createForUsage(VibrationAttributes.USAGE_MEDIA))
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.O ->
      vibrate(VibrationEffect.createOneShot(ms, STRONGEST))
    else -> vibrate(ms)
  }
}
