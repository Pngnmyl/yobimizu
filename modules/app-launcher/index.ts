import { NativeModule, requireNativeModule } from "expo";

declare class AppLauncherModule extends NativeModule {
  /** ホーム画面から開けるアプリを、名前の順に返す */
  listApps(): Promise<{ id: string; name: string }[]>;
  /** アイコンの画像。消されたアプリならnull */
  getIcon(id: string): Promise<string | null>;
  /** 開けたらtrue */
  open(id: string): Promise<boolean>;
}

export default requireNativeModule<AppLauncherModule>("AppLauncher");
