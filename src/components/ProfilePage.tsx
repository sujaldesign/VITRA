import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Ruler, Target, UserRound, Save } from "lucide-react";

type UnitSystem = "metric" | "imperial";
type Profile = {
  id?: string;
  display_name: string;
  date_of_birth: string;
  gender: string;
  height_cm: number | null;
  weight_kg: number | null;
  target_weight_kg: number | null;
  body_fat_percent: number | null;
  muscle_mass_kg: number | null;
  chest_cm: number | null;
  waist_cm: number | null;
  hips_cm: number | null;
  arm_cm: number | null;
  thigh_cm: number | null;
  calf_cm: number | null;
  fitness_goal: string;
  activity_level: string;
  unit_system: UnitSystem;
};
type FormState = {
  display_name: string; date_of_birth: string; gender: string;
  height: string; weight: string; target_weight: string; body_fat_percent: string;
  muscle_mass: string; chest: string; waist: string; hips: string; arm: string;
  thigh: string; calf: string; fitness_goal: string; activity_level: string;
  unit_system: UnitSystem;
};
const empty: FormState = {
  display_name:"",date_of_birth:"",gender:"",height:"",weight:"",target_weight:"",
  body_fat_percent:"",muscle_mass:"",chest:"",waist:"",hips:"",arm:"",thigh:"",calf:"",
  fitness_goal:"Build muscle",activity_level:"Moderately active",unit_system:"metric"
};
const asNum=(v:string)=>v.trim()===""?null:Number(v);
const toLength=(v:number|null|undefined,unit:UnitSystem)=>v==null?"":String(Number((unit==="imperial"?v/2.54:v).toFixed(1)));
const toMass=(v:number|null|undefined,unit:UnitSystem)=>v==null?"":String(Number((unit==="imperial"?v*2.2046226218:v).toFixed(1)));
function fromRow(row:Partial<Profile>):FormState {
  const unit=row.unit_system==="imperial"?"imperial":"metric";
  return {
    ...empty,display_name:row.display_name??"",date_of_birth:row.date_of_birth??"",gender:row.gender??"",
    height:toLength(row.height_cm,unit),weight:toMass(row.weight_kg,unit),target_weight:toMass(row.target_weight_kg,unit),
    body_fat_percent:row.body_fat_percent==null?"":String(row.body_fat_percent),muscle_mass:toMass(row.muscle_mass_kg,unit),
    chest:toLength(row.chest_cm,unit),waist:toLength(row.waist_cm,unit),hips:toLength(row.hips_cm,unit),
    arm:toLength(row.arm_cm,unit),thigh:toLength(row.thigh_cm,unit),calf:toLength(row.calf_cm,unit),
    fitness_goal:row.fitness_goal??empty.fitness_goal,activity_level:row.activity_level??empty.activity_level,unit_system:unit
  };
}
function toRow(f:FormState) {
  const imperial=f.unit_system==="imperial";
  const length=(v:string)=>{const n=asNum(v);return n===null?null:Number((imperial?n*2.54:n).toFixed(2));};
  const mass=(v:string)=>{const n=asNum(v);return n===null?null:Number((imperial?n/2.2046226218:n).toFixed(2));};
  return {
    display_name:f.display_name.trim(),date_of_birth:f.date_of_birth||null,gender:f.gender||null,
    height_cm:length(f.height),weight_kg:mass(f.weight),target_weight_kg:mass(f.target_weight),
    body_fat_percent:asNum(f.body_fat_percent),muscle_mass_kg:mass(f.muscle_mass),
    chest_cm:length(f.chest),waist_cm:length(f.waist),hips_cm:length(f.hips),
    arm_cm:length(f.arm),thigh_cm:length(f.thigh),calf_cm:length(f.calf),
    fitness_goal:f.fitness_goal,activity_level:f.activity_level,unit_system:f.unit_system
  };
}
export default function ProfilePage({preview}:{preview:boolean}) {
  const [form,setForm]=useState<FormState>(empty);
  const [loading,setLoading]=useState(!preview);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const lenUnit=form.unit_system==="metric"?"cm":"in";
  const massUnit=form.unit_system==="metric"?"kg":"lb";
  useEffect(()=>{
    let active=true;
    const load=async()=>{
      if(preview){try{const raw=localStorage.getItem("vitra-profile");if(raw&&active)setForm(JSON.parse(raw) as FormState);}catch{/* local preview data can be ignored */}return;}
      if(!supabase){if(active){setLoading(false);setMessage("Supabase is not configured.");}return;}
      const {data:{user}}=await supabase.auth.getUser();
      if(!user){if(active){setLoading(false);setMessage("Please sign in again to load your profile.");}return;}
      const {data,error}=await supabase.from("profiles").select("*").eq("id",user.id).maybeSingle();
      if(!active)return;
      if(error)setMessage("Could not load profile: "+error.message);
      else if(data)setForm(fromRow(data as Partial<Profile>));
      setLoading(false);
    };
    void load();return()=>{active=false;};
  },[preview]);
  const set=(key:keyof FormState,value:string)=>setForm(v=>({...v,[key]:value}));
  const changeUnits=(unit:UnitSystem)=>{
    if(unit===form.unit_system)return;
    const lf=unit==="imperial"?1/2.54:2.54,mf=unit==="imperial"?2.2046226218:1/2.2046226218;
    const cv=(v:string,f:number)=>v.trim()===""?"":String(Number((Number(v)*f).toFixed(1)));
    setForm(v=>({...v,unit_system:unit,height:cv(v.height,lf),chest:cv(v.chest,lf),waist:cv(v.waist,lf),hips:cv(v.hips,lf),arm:cv(v.arm,lf),thigh:cv(v.thigh,lf),calf:cv(v.calf,lf),weight:cv(v.weight,mf),target_weight:cv(v.target_weight,mf),muscle_mass:cv(v.muscle_mass,mf)}));
  };
  const save=async(e:React.FormEvent<HTMLFormElement>)=>{
    e.preventDefault();setMessage("");
    const row=toRow(form);
    if(row.height_cm!==null&&(row.height_cm<80||row.height_cm>250)){setMessage("Enter a valid height between 80 and 250 cm.");return;}
    if(row.weight_kg!==null&&(row.weight_kg<20||row.weight_kg>500)){setMessage("Enter a valid weight between 20 and 500 kg.");return;}
    if(row.body_fat_percent!==null&&(row.body_fat_percent<1||row.body_fat_percent>75)){setMessage("Body fat percentage must be between 1 and 75.");return;}
    setSaving(true);
    try{
      if(preview){localStorage.setItem("vitra-profile",JSON.stringify(form));setMessage("Profile saved in this browser preview.");}
      else if(supabase){const {data:{user}}=await supabase.auth.getUser();if(!user)throw new Error("Your session expired. Please sign in again.");const {error}=await supabase.from("profiles").upsert({id:user.id,...row},{onConflict:"id"});if(error)throw error;setMessage("Your profile has been saved securely.");}
      else throw new Error("Supabase is not configured.");
    }catch(error){setMessage(error instanceof Error?error.message:"Could not save your profile.");}
    finally{setSaving(false);}
  };
  const field=(label:string,key:keyof FormState,unit?:string,placeholder="")=><label className="profile-field"><span>{label}{unit&&<small>{unit}</small>}</span><input value={form[key]} onChange={e=>set(key,e.target.value)} inputMode={key==="display_name"?"text":"decimal"} placeholder={placeholder}/></label>;
  if(loading)return <div className="panel profile-loading">Loading your profile…</div>;
  return <div className="profile-layout">
    <section className="panel profile-hero"><div className="profile-avatar-large">{form.display_name.trim().charAt(0).toUpperCase()||"V"}</div><div><span className="eyebrow">YOUR PERSONAL BASELINE</span><h2>{form.display_name||"Build your profile"}</h2><p>Keep your measurements and goals current to make VITRA's insights more useful.</p></div><span className="profile-completion">{[form.display_name,form.height,form.weight,form.fitness_goal].filter(Boolean).length}/4 CORE DETAILS</span></section>
    <form className="profile-form" onSubmit={save}>
      <section className="panel profile-panel"><div className="profile-section-heading"><div><span className="eyebrow">01 / IDENTITY</span><h3>Personal information</h3><p>Your basic details and preferred measurement system.</p></div><UserRound size={19}/></div><div className="profile-grid">
        {field("DISPLAY NAME","display_name",undefined,"Your name")}
        <label className="profile-field"><span>DATE OF BIRTH</span><input type="date" value={form.date_of_birth} onChange={e=>set("date_of_birth",e.target.value)}/></label>
        <label className="profile-field"><span>GENDER <small>OPTIONAL</small></span><select value={form.gender} onChange={e=>set("gender",e.target.value)}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="non_binary">Non-binary</option><option value="other">Other</option></select></label>
        <label className="profile-field"><span>MEASUREMENT SYSTEM</span><select value={form.unit_system} onChange={e=>changeUnits(e.target.value as UnitSystem)}><option value="metric">Metric (cm, kg)</option><option value="imperial">Imperial (in, lb)</option></select></label>
      </div></section>
      <section className="panel profile-panel"><div className="profile-section-heading"><div><span className="eyebrow">02 / BODY METRICS</span><h3>Body measurements</h3><p>Track your baseline and monitor changes over time.</p></div><Ruler size={19}/></div><div className="profile-grid">
        {field("HEIGHT","height",lenUnit,"e.g. "+(lenUnit==="cm"?"175":"68.9"))}{field("CURRENT WEIGHT","weight",massUnit,"Your current weight")}{field("TARGET WEIGHT","target_weight",massUnit,"Your goal weight")}
        {field("BODY FAT","body_fat_percent","%","Optional")}{field("MUSCLE MASS","muscle_mass",massUnit,"Optional")}
        {field("CHEST","chest",lenUnit)}{field("WAIST","waist",lenUnit)}{field("HIPS","hips",lenUnit)}{field("ARM","arm",lenUnit)}{field("THIGH","thigh",lenUnit)}{field("CALF","calf",lenUnit)}
      </div><p className="profile-helper">Measurements are stored in metric units and converted automatically when you switch systems.</p></section>
      <section className="panel profile-panel"><div className="profile-section-heading"><div><span className="eyebrow">03 / DIRECTION</span><h3>Fitness goals</h3><p>Tell VITRA what you're working towards.</p></div><Target size={19}/></div><div className="profile-grid">
        <label className="profile-field"><span>PRIMARY GOAL</span><select value={form.fitness_goal} onChange={e=>set("fitness_goal",e.target.value)}><option>Build muscle</option><option>Lose body fat</option><option>Improve strength</option><option>Improve endurance</option><option>General fitness</option><option>Maintain weight</option></select></label>
        <label className="profile-field"><span>ACTIVITY LEVEL</span><select value={form.activity_level} onChange={e=>set("activity_level",e.target.value)}><option>Sedentary</option><option>Lightly active</option><option>Moderately active</option><option>Very active</option><option>Extremely active</option></select></label>
      </div></section>
      {message&&<div className="profile-message" role="status">{message}</div>}
      <div className="profile-actions"><span>Only you can access your saved profile.</span><button className="primary-button" type="submit" disabled={saving}><Save size={15}/>{saving?"Saving profile…":"Save profile"}</button></div>
    </form>
  </div>;
}
