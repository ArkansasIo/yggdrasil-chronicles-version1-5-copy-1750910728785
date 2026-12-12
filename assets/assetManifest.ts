/** Central asset registry. Add generated/approved files here as they are committed.
 * Paths are intentionally metadata-only until the corresponding binary artwork exists in the repo.
 */
export type GameAssetCategory =
  | 'key-art'|'region-background'|'dungeon-background'|'raid-background'
  | 'class-portrait'|'enemy-portrait'|'boss-art'|'weapon-icon'|'armor-icon'
  | 'item-icon'|'skill-icon'|'ui-frame'|'map-marker'|'visual-effect';

export type GameAssetSpec = {
  id:string;
  category:GameAssetCategory;
  title:string;
  path:string;
  width:number;
  height:number;
  format:'png'|'webp'|'jpg';
  transparent:boolean;
  status:'concept'|'ready'|'placeholder';
  focalPoint?:'center'|'top'|'bottom'|'left'|'right';
};

export const GAME_ASSETS:GameAssetSpec[] = [
  {id:'keyart-dragonfall-citadel',category:'key-art',title:'The Shattered Crown — Dragonfall Citadel',path:'assets/images/key-art/dragonfall-citadel.webp',width:2048,height:1152,format:'webp',transparent:false,status:'concept',focalPoint:'center'},
  {id:'keyart-yggdrasil-feature-board',category:'key-art',title:'Yggdrasil Chronicles — Systems Showcase',path:'assets/images/key-art/yggdrasil-systems-showcase.webp',width:2048,height:1152,format:'webp',transparent:false,status:'concept',focalPoint:'center'},
  {id:'region-greenwake',category:'region-background',title:'Greenwake Rootlands',path:'assets/images/regions/greenwake-rootlands.webp',width:1920,height:1080,format:'webp',transparent:false,status:'placeholder'},
  {id:'region-cinderreach',category:'region-background',title:'Cinderreach Expanse',path:'assets/images/regions/cinderreach-expanse.webp',width:1920,height:1080,format:'webp',transparent:false,status:'placeholder'},
  {id:'dungeon-lantern-archive',category:'dungeon-background',title:'The Lantern Archive',path:'assets/images/dungeons/lantern-archive.webp',width:1600,height:900,format:'webp',transparent:false,status:'placeholder'},
  {id:'raid-ashen-throne',category:'raid-background',title:'The Ashen Throne',path:'assets/images/raids/ashen-throne.webp',width:1920,height:1080,format:'webp',transparent:false,status:'placeholder'},
  {id:'boss-rootheart-drake',category:'boss-art',title:'Rootheart Drake',path:'assets/images/bosses/rootheart-drake.webp',width:1024,height:1024,format:'webp',transparent:true,status:'placeholder'},
  {id:'class-wayfarer',category:'class-portrait',title:'Wayfarer',path:'assets/images/classes/wayfarer.webp',width:768,height:1024,format:'webp',transparent:true,status:'placeholder'},
  {id:'icon-ashen-greatblade',category:'weapon-icon',title:'Ashen Greatblade',path:'assets/images/icons/weapons/ashen-greatblade.webp',width:256,height:256,format:'webp',transparent:true,status:'placeholder'},
  {id:'icon-rootheart-oath',category:'item-icon',title:'Rootheart Oath',path:'assets/images/icons/items/rootheart-oath.webp',width:256,height:256,format:'webp',transparent:true,status:'placeholder'},
  {id:'ui-ornate-gold-frame',category:'ui-frame',title:'Ornate Gold Frame',path:'assets/images/ui/ornate-gold-frame.webp',width:1024,height:512,format:'webp',transparent:true,status:'placeholder'}
];

export const findGameAsset=(id:string)=>GAME_ASSETS.find(asset=>asset.id===id);
