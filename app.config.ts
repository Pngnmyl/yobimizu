import type { ExpoConfig } from "expo/config";

// Androidは、番号が前より大きいときだけ上書きを受け付ける
const versionCode = Number(process.env.EXPO_PUBLIC_BUILD_NUMBER ?? 1);

const config: ExpoConfig = {
  name: "よびみず",
  slug: "yobimizu",
  version: "0.1.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  android: {
    package: "com.pngnmyl.yobimizu", // 変えると別のアプリとして扱われ、登録と設定が引き継がれない
    versionCode,
    // ひな型が付ける権限のうち、使わないものを外す
    blockedPermissions: [
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
    ],
    adaptiveIcon: {
      backgroundColor: "#0a1a3f",
      foregroundImage: "./assets/icon-foreground.png",
      monochromeImage: "./assets/icon-monochrome.png",
    },
  },
};

export default config;
