/** Shared, mode-independent progression rules for Yggdrasil Chronicles.
 * This local profile is a client prototype. Online authority must move to a server.
 */
export const CHARACTER_LEVEL_CAP = 720;
export const PROGRESSION_STORAGE_KEY = 'yggdrasil.shared-progression.v1';

export type CurrencyWallet = { runes:number; crowns:number; honor:number };
export type ProgressionProfile = {
  schemaVersion:1;
  level:number;
  experience:number;
  totalExperience:number;
  currencies:CurrencyWallet;
  inventory:Record<string,number>;
  completedRewards:string[];
  unlockedTitles:string[];
};

export type RewardBundle = {
  experience?:number;
  runes?:number;
  crowns?:number;
  honor?:number;
  items?:Record<string,number>;
  title?:string;
};

export const createProgressionProfile = ():ProgressionProfile => ({
  schemaVersion:1, level:1, experience:0, totalExperience:0,
  currencies:{runes:0,crowns:0,honor:0}, inventory:{},
  completedRewards:[], unlockedTitles:[]
});

/** XP required for the next level. Growth is steady early and bounded at cap. */
export function experienceForNextLevel(level:number):number {
  const safeLevel=Math.max(1,Math.min(CHARACTER_LEVEL_CAP,Math.floor(level)));
  return Math.floor(100 + safeLevel*safeLevel*18 + safeLevel*42);
}

export function normalizeProgressionProfile(input:Partial<ProgressionProfile>|null|undefined):ProgressionProfile {
  const base=createProgressionProfile();
  if(!input)return base;
  const currencies=input.currencies||base.currencies;
  return {
    ...base,...input,schemaVersion:1,
    level:Math.max(1,Math.min(CHARACTER_LEVEL_CAP,Math.floor(input.level||1))),
    experience:Math.max(0,Math.floor(input.experience||0)),
    totalExperience:Math.max(0,Math.floor(input.totalExperience||0)),
    currencies:{
      runes:Math.max(0,Math.floor(currencies.runes||0)),
      crowns:Math.max(0,Math.floor(currencies.crowns||0)),
      honor:Math.max(0,Math.floor(currencies.honor||0))
    },
    inventory:{...base.inventory,...(input.inventory||{})},
    completedRewards:[...(input.completedRewards||[])],
    unlockedTitles:[...(input.unlockedTitles||[])]
  };
}

export function applyExperience(profile:ProgressionProfile,amount:number):ProgressionProfile {
  const gain=Math.max(0,Math.floor(amount));
  let level=profile.level;
  let experience=profile.experience+gain;
  while(level<CHARACTER_LEVEL_CAP && experience>=experienceForNextLevel(level)){
    experience-=experienceForNextLevel(level);
    level++;
  }
  if(level===CHARACTER_LEVEL_CAP)experience=0;
  return {...profile,level,experience,totalExperience:profile.totalExperience+gain};
}

/** Idempotent reward application prevents duplicate payouts from repeated renders. */
export function applyRewardOnce(profile:ProgressionProfile,rewardId:string,reward:RewardBundle):ProgressionProfile {
  if(!rewardId || profile.completedRewards.includes(rewardId))return profile;
  const next=applyExperience(profile,reward.experience||0);
  const inventory={...next.inventory};
  Object.entries(reward.items||{}).forEach(([id,count])=>{
    if(id && count>0)inventory[id]=(inventory[id]||0)+Math.floor(count);
  });
  const unlockedTitles=reward.title&&!next.unlockedTitles.includes(reward.title)
    ? [...next.unlockedTitles,reward.title] : next.unlockedTitles;
  return {
    ...next,
    currencies:{
      runes:next.currencies.runes+Math.max(0,Math.floor(reward.runes||0)),
      crowns:next.currencies.crowns+Math.max(0,Math.floor(reward.crowns||0)),
      honor:next.currencies.honor+Math.max(0,Math.floor(reward.honor||0))
    },
    inventory,unlockedTitles,completedRewards:[...next.completedRewards,rewardId]
  };
}

export function experienceProgress(profile:ProgressionProfile):number {
  if(profile.level>=CHARACTER_LEVEL_CAP)return 100;
  return Math.min(100,profile.experience/experienceForNextLevel(profile.level)*100);
}
