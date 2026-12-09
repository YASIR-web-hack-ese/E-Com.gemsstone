declare module "webgi" {
  export const ViewerApp: any;
  export const AssetManagerPlugin: any;
  export const TonemapPlugin: any;
  export const CameraViewPlugin: any;
  export const MaterialConfiguratorBasePlugin: any;
  export const NormalBufferPlugin: any;
  export const SSBevelPlugin: any;
  export const EasingFunctions: any;
  export function addBasePlugins(viewer: any): Promise<void>;
}
