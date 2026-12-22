package expo.modules.applauncher

import android.app.ActivityOptions
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.util.Base64
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream
import java.text.Collator

private const val ICON_PX = 96

/** 端末に入っているアプリの一覧を読み、選んだものを開く */
class AppLauncherModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("AppLauncher")

    // 数が多いと時間がかかるので、画面を止めないよう別の流れで読む
    AsyncFunction("listApps") {
      val pm = context.packageManager
      val launchable = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
      val byName = Collator.getInstance()
      pm.queryIntentActivities(launchable, 0)
        .filter { it.activityInfo.packageName != context.packageName } // 自分自身は行き先にならない
        .distinctBy { it.activityInfo.packageName }
        .map { mapOf("id" to it.activityInfo.packageName, "name" to it.loadLabel(pm).toString()) }
        .sortedWith { a, b -> byName.compare(a["name"], b["name"]) }
    }

    // 一覧と一緒に返すと重いので、画面に出るものだけを1つずつ読む
    AsyncFunction("getIcon") { id: String ->
      try {
        val drawable = context.packageManager.getApplicationIcon(id)
        val bitmap = Bitmap.createBitmap(ICON_PX, ICON_PX, Bitmap.Config.ARGB_8888)
        drawable.setBounds(0, 0, ICON_PX, ICON_PX)
        drawable.draw(Canvas(bitmap))
        val png = ByteArrayOutputStream().also { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
        "data:image/png;base64," + Base64.encodeToString(png.toByteArray(), Base64.NO_WRAP)
      } catch (e: android.content.pm.PackageManager.NameNotFoundException) {
        null // 登録した後に消されたアプリ
      }
    }

    // 開けたかどうかを返す。消されたアプリや、開くことを禁じられたアプリではfalseになる
    AsyncFunction("open") { id: String ->
      val activity = appContext.currentActivity ?: return@AsyncFunction false
      val intent = context.packageManager.getLaunchIntentForPackage(id) ?: return@AsyncFunction false
      // ホーム画面のアイコンと同じ開き方にし、すでに動いていれば続きから表示する
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
      // フェードした画面から、そのまま溶けるように切り替える
      val softly = ActivityOptions.makeCustomAnimation(activity, android.R.anim.fade_in, android.R.anim.fade_out)
      try {
        activity.startActivity(intent, softly.toBundle())
        true
      } catch (e: RuntimeException) { // 見つからない(ActivityNotFound)、許されない(Security)など
        false
      }
    }.runOnQueue(Queues.MAIN)
  }
}
