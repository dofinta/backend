import { useMemo, useState } from 'react';
import { BarChart3, Download, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import Button from '@/components/common/Button';
import FilterDropdown from '@/components/common/FilterDropdown';
import StatCard from '@/components/common/StatCard';
import EmptyState from '@/components/common/EmptyState';
import { useStore } from '@/hooks/useDashboardData';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#D96B57','#5C8FD9','#5FA97C','#D9A557','#A78BFA','#6E6F6B','#3FB7A5'];
const PRESETS_KEY = 'dofinta.report-presets';

function loadPresets() { try { return JSON.parse(localStorage.getItem(PRESETS_KEY) || '[]'); } catch { return []; } }
function savePresets(p) { localStorage.setItem(PRESETS_KEY, JSON.stringify(p)); }

export default function ReportsPage() {
  const { employees, skills, skillCategories, employeeSkills, roles, roleRequirements, assessments, gaps } = useStore();
  const [department, setDepartment] = useState('all');
  const [roleId, setRoleId] = useState('all');
  const [categoryId, setCategoryId] = useState('all');
  const [period, setPeriod] = useState('all');
  const [presets, setPresets] = useState(loadPresets());
  const [presetName, setPresetName] = useState('');

  const departments = useMemo(() => ['all', ...Array.from(new Set(employees.map((e)=>e.department).filter(Boolean)))], [employees]);
  const inPeriod = (dateStr) => {
    if (period === 'all' || !dateStr) return period === 'all';
    const d = new Date(dateStr).getTime();
    const now = Date.now();
    const days = period === '30d' ? 30 : period === '90d' ? 90 : 365;
    return d >= now - days*86400000;
  };

  const fEmployees = useMemo(() => employees.filter((e) => department==='all' || e.department===department), [employees, department]);
  const empIds = new Set(fEmployees.map((e)=>e.id));
  const fAssess = useMemo(() => assessments.filter((a) => empIds.has(a.employeeId) && (period==='all' || inPeriod(a.assessmentDate))), [assessments, empIds, period]);
  const fGaps = useMemo(() => gaps.filter((g) => empIds.has(g.employeeId) && (roleId==='all' || g.roleId===roleId)), [gaps, empIds, roleId]);
  const fEmpSkills = useMemo(() => employeeSkills.filter((es) => {
    if (!empIds.has(es.employeeId)) return false;
    if (categoryId==='all') return true;
    const skill = skills.find((s)=>s.id===es.skillId);
    return skill?.categoryId === categoryId;
  }), [employeeSkills, empIds, categoryId, skills]);

  const skillName = (id) => skills.find((s)=>s.id===id)?.name || id;
  const catName = (id) => skillCategories.find((c)=>c.id===id)?.name || 'Uncategorized';

  const deptAvailability = useMemo(() => {
    const map = {};
    fEmployees.forEach((e) => { const k=e.department||'Unassigned'; if(!map[k]) map[k]={dept:k, employees:0, skills:0}; map[k].employees++; });
    fEmpSkills.forEach((es) => { const e=fEmployees.find((x)=>x.id===es.employeeId); const k=e?.department||'Unassigned'; if(!map[k]) map[k]={dept:k, employees:0, skills:0}; map[k].skills++; });
    return Object.values(map);
  }, [fEmployees, fEmpSkills]);

  const proficiencyDist = useMemo(() => {
    const b=[0,0,0,0,0]; fEmpSkills.forEach((es)=>{ const p=Number(es.proficiency); if(p>=1&&p<=5) b[p-1]++; });
    return b.map((v,i)=>({name:`Level ${i+1}`, value:v}));
  }, [fEmpSkills]);

  const categoryDist = useMemo(() => {
    const map = {};
    fEmpSkills.forEach((es)=>{ const s=skills.find((x)=>x.id===es.skillId); const k=catName(s?.categoryId); map[k]=(map[k]||0)+1; });
    return Object.entries(map).map(([name,value])=>({name,value}));
  }, [fEmpSkills, skills, skillCategories]);

  const gapByStatus = useMemo(() => {
    const m = {open:0,in_progress:0,resolved:0,deferred:0}; fGaps.forEach((g)=>m[g.status]=(m[g.status]||0)+1);
    return [{name:'Open',value:m.open,color:'#D95C5C'},{name:'In Progress',value:m.in_progress,color:'#D9A557'},{name:'Resolved',value:m.resolved,color:'#5FA97C'},{name:'Deferred',value:m.deferred,color:'#6E6F6B'}].filter(x=>x.value>0);
  }, [fGaps]);

  const roleCoverage = useMemo(() => {
    const targetRoles = roles.filter((r)=> (department==='all' || r.department===department) && (roleId==='all' || r.id===roleId));
    return targetRoles.map((r) => {
      const reqs = roleRequirements.filter((rr)=>rr.roleId===r.id);
      const deptEmps = employees.filter((e)=>e.department===r.department);
      let met=0,total=0;
      reqs.forEach((req)=>{ total++; const has = deptEmps.some((e)=>{ const es=employeeSkills.find((x)=>x.employeeId===e.id && x.skillId===req.skillId); return Number(es?.proficiency||0) >= Number(req.requiredLevel); }); if(has) met++; });
      return { name: r.title.length>18? r.title.slice(0,18)+'…':r.title, coverage: total? Math.round((met/total)*100):0 };
    });
  }, [roles, roleRequirements, employees, employeeSkills, department, roleId]);

  const roleSuitability = useMemo(() => {
    // top employees vs selected/all role
    const targetRoles = roles.filter((r)=> roleId==='all' ? true : r.id===roleId);
    const rows = [];
    targetRoles.forEach((r)=>{
      const reqs = roleRequirements.filter((rr)=>rr.roleId===r.id);
      fEmployees.forEach((e)=>{
        if(reqs.length===0) return;
        let met=0; reqs.forEach((req)=>{ const es=employeeSkills.find((x)=>x.employeeId===e.id && x.skillId===req.skillId); if(Number(es?.proficiency||0) >= Number(req.requiredLevel)) met++; });
        rows.push({ employee: e.name, role: r.title, suitability: Math.round((met/reqs.length)*100), met, total:reqs.length });
      });
    });
    return rows.sort((a,b)=>b.suitability-a.suitability).slice(0,8);
  }, [roles, roleRequirements, fEmployees, employeeSkills, roleId]);

  const exportCsv = () => {
    const rows = [['Employee','Department','Designation','Skill','Proficiency','Category']];
    fEmpSkills.forEach((es)=>{
      const e=employees.find((x)=>x.id===es.employeeId); const s=skills.find((x)=>x.id===es.skillId);
      rows.push([e?.name||'', e?.department||'', e?.designation||'', s?.name||'', String(es.proficiency||''), catName(s?.categoryId)]);
    });
    const csv = rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], {type:'text/csv'}); const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='dofinta-workforce-report.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const savePreset = () => {
    if(!presetName.trim()) return;
    const next = [...presets.filter((p)=>p.name!==presetName.trim()), { id: Date.now().toString(), name: presetName.trim(), department, roleId, categoryId, period }];
    setPresets(next); savePresets(next); setPresetName('');
  };
  const applyPreset = (p) => { setDepartment(p.department); setRoleId(p.roleId); setCategoryId(p.categoryId); setPeriod(p.period); };
  const deletePreset = (id) => { const next = presets.filter((p)=>p.id!==id); setPresets(next); savePresets(next); };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" description="Analyze workforce skills distribution, capability levels, role coverage, and development progress." actions={<Button icon={Download} onClick={exportCsv}>Export CSV</Button>} />

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-card p-4 sm:grid-cols-2 xl:grid-cols-4">
        <FilterDropdown label="Department" value={department} onChange={setDepartment} options={departments.map((d)=>({value:d,label:d==='all'?'All departments':d}))} />
        <FilterDropdown label="Role" value={roleId} onChange={setRoleId} options={[{value:'all',label:'All roles'}, ...roles.map((r)=>({value:r.id,label:r.title}))]} />
        <FilterDropdown label="Skill category" value={categoryId} onChange={setCategoryId} options={[{value:'all',label:'All categories'}, ...skillCategories.map((c)=>({value:c.id,label:c.name}))]} />
        <FilterDropdown label="Assessment period" value={period} onChange={setPeriod} options={[{value:'all',label:'All time'},{value:'30d',label:'Last 30 days'},{value:'90d',label:'Last 90 days'},{value:'365d',label:'Last 12 months'}]} />
      </div>

      <div className="rounded-lg border border-line bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-ink">Saved Report Views</h3>
            <p className="text-xs text-ink-faint">Save and reuse filter combinations.</p>
          </div>
          <div className="flex gap-2">
            <input value={presetName} onChange={(e)=>setPresetName(e.target.value)} placeholder="Preset name" className="h-9 rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-faint outline-none focus:border-accent/50" />
            <Button size="sm" variant="primary" icon={Plus} onClick={savePreset} disabled={!presetName.trim()}>Save</Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((p)=>(
            <span key={p.id} className="inline-flex items-center gap-2 rounded-md border border-line bg-elevated px-2.5 py-1 text-xs text-ink">
              <button onClick={()=>applyPreset(p)} className="hover:text-accent">{p.name}</button>
              <button onClick={()=>deletePreset(p.id)} className="text-ink-faint hover:text-bad" aria-label={`Delete ${p.name}`}><Trash2 size={12}/></button>
            </span>
          ))}
          {!presets.length && <span className="text-xs text-ink-faint">No saved views yet.</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Employees in scope" value={fEmployees.length} icon={BarChart3} sub="Matching filters" />
        <StatCard label="Skill records" value={fEmpSkills.length} icon={BarChart3} sub="Employee-skill records" />
        <StatCard label="Assessments" value={fAssess.length} icon={BarChart3} sub={period==='all'?'All time':'In selected period'} />
        <StatCard label="Open gaps" value={fGaps.filter((g)=>g.status==='open'||g.status==='in_progress').length} icon={BarChart3} sub={`${fGaps.length} total gaps`} trendTone={fGaps.some((g)=>g.priority==='high' && g.status!=='resolved')?'bad':'ok'} trend={fGaps.some((g)=>g.priority==='high' && g.status!=='resolved')?'High priority present':'Stable'} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Department Skills Availability</h3>
          <p className="mb-4 text-xs text-ink-faint">Employees and recorded skills by department</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={deptAvailability}><CartesianGrid strokeDasharray="3 3" stroke="#222424" vertical={false} /><XAxis dataKey="dept" tick={{fill:'#6E6F6B',fontSize:11}} axisLine={{stroke:'#2B2D2D'}} tickLine={false}/><YAxis tick={{fill:'#6E6F6B',fontSize:11}} axisLine={false} tickLine={false} allowDecimals={false}/><Tooltip contentStyle={{background:'#1D1F1F',border:'1px solid #2B2D2D',borderRadius:6,color:'#F4F3EF'}}/><Bar dataKey="employees" name="Employees" fill="#5C8FD9" radius={[4,4,0,0]} /><Bar dataKey="skills" name="Skill records" fill="#D96B57" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Proficiency Distribution</h3>
          <p className="mb-4 text-xs text-ink-faint">Workforce capability levels</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={proficiencyDist}><CartesianGrid strokeDasharray="3 3" stroke="#222424" vertical={false} /><XAxis dataKey="name" tick={{fill:'#6E6F6B',fontSize:11}} axisLine={{stroke:'#2B2D2D'}} tickLine={false}/><YAxis tick={{fill:'#6E6F6B',fontSize:11}} axisLine={false} tickLine={false} allowDecimals={false}/><Tooltip contentStyle={{background:'#1D1F1F',border:'1px solid #2B2D2D',borderRadius:6,color:'#F4F3EF'}}/><Bar dataKey="value" name="Records" fill="#5FA97C" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Skills by Category</h3>
          <p className="mb-2 text-xs text-ink-faint">Distribution of recorded skills</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryDist.length?categoryDist:[{name:'No data',value:1}]} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={2}>{(categoryDist.length?categoryDist:[{name:'No data',value:1}]).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}</Pie><Tooltip contentStyle={{background:'#1D1F1F',border:'1px solid #2B2D2D',borderRadius:6,color:'#F4F3EF'}}/></PieChart></ResponsiveContainer></div>
          <ul className="space-y-1">{categoryDist.map((c,i)=>(<li key={c.name} className="flex justify-between text-xs"><span className="flex items-center gap-2 text-ink-muted"><span className="h-2 w-2 rounded-full" style={{background:COLORS[i%COLORS.length]}}/>{c.name}</span><span className="text-ink">{c.value}</span></li>))}</ul>
        </div>
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Gap Development Progress</h3>
          <p className="mb-2 text-xs text-ink-faint">Gap status breakdown</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={gapByStatus.length?gapByStatus:[{name:'No gaps',value:1,color:'#2B2D2D'}]} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={2}>{(gapByStatus.length?gapByStatus:[{color:'#2B2D2D'}]).map((g,i)=><Cell key={i} fill={g.color} />)}</Pie><Tooltip contentStyle={{background:'#1D1F1F',border:'1px solid #2B2D2D',borderRadius:6,color:'#F4F3EF'}}/></PieChart></ResponsiveContainer></div>
          <ul className="space-y-1">{gapByStatus.map((g)=>(<li key={g.name} className="flex justify-between text-xs"><span className="flex items-center gap-2 text-ink-muted"><span className="h-2 w-2 rounded-full" style={{background:g.color}}/>{g.name}</span><span className="text-ink">{g.value}</span></li>))}{!gapByStatus.length && <li className="text-xs text-ink-faint">No gaps in scope.</li>}</ul>
        </div>
        <div className="rounded-lg border border-line bg-card p-5">
          <h3 className="font-display text-sm font-semibold text-ink">Role Coverage</h3>
          <p className="mb-4 text-xs text-ink-faint">% of required skills met by department employees</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={roleCoverage} layout="vertical" margin={{left:10,right:10}}><CartesianGrid strokeDasharray="3 3" stroke="#222424" horizontal={false} /><XAxis type="number" domain={[0,100]} tick={{fill:'#6E6F6B',fontSize:11}} axisLine={false} tickLine={false}/><YAxis type="category" dataKey="name" width={90} tick={{fill:'#A6A6A2',fontSize:10}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#1D1F1F',border:'1px solid #2B2D2D',borderRadius:6,color:'#F4F3EF'}}/><Bar dataKey="coverage" name="Coverage %" fill="#D9A557" radius={[0,4,4,0]} barSize={18} /></BarChart></ResponsiveContainer></div>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-card p-5">
        <h3 className="font-display text-sm font-semibold text-ink">Role Suitability Indicators</h3>
        <p className="mb-3 text-xs text-ink-faint">Employees ranked by match against role requirements (top results)</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-line text-xs uppercase tracking-wide text-ink-faint"><th className="px-3 py-2">Employee</th><th className="px-3 py-2">Target Role</th><th className="px-3 py-2">Match</th><th className="px-3 py-2">Requirements Met</th></tr></thead>
            <tbody>
              {roleSuitability.map((r,i)=>(
                <tr key={i} className="border-b border-line/60 last:border-0">
                  <td className="px-3 py-2 text-ink">{r.employee}</td>
                  <td className="px-3 py-2 text-ink-muted">{r.role}</td>
                  <td className="px-3 py-2"><div className="flex items-center gap-2"><div className="h-1.5 w-24 rounded-full bg-elevated"><div className="h-1.5 rounded-full bg-accent" style={{width:`${r.suitability}%`}} /></div><span className="text-xs text-ink-muted">{r.suitability}%</span></div></td>
                  <td className="px-3 py-2 text-ink-muted">{r.met}/{r.total}</td>
                </tr>
              ))}
              {!roleSuitability.length && <tr><td colSpan={4} className="px-3 py-8 text-center text-sm text-ink-faint">No suitability data. Add role requirements and employee skills to see matches.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
