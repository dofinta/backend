import { useMemo, useState } from 'react';
import { BookOpen, FolderTree, Plus } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import AddButton from '@/components/common/AddButton';
import DataTable from '@/components/common/DataTable';
import SearchBar from '@/components/common/SearchBar';
import FilterDropdown from '@/components/common/FilterDropdown';
import EmptyState from '@/components/common/EmptyState';
import Can from '@/components/auth/Can';
import Button from '@/components/common/Button';
import CreateRecordModal from '@/components/common/CreateRecordModal';
import CrudRowActions from '@/components/common/CrudRowActions';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Pagination, usePagination } from '@/components/common/Pagination';
import { useStore } from '@/hooks/useDashboardData';
import { useToast } from '@/hooks/useToast';
import { skillService, skillCategoryService } from '@/services/dataStore';

export default function SkillsPage() {
  const { toast } = useToast();
  const { skills, skillCategories } = useStore();
  const [tab, setTab] = useState('skills');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editSkill, setEditSkill] = useState(null);
  const [deleteSkill, setDeleteSkill] = useState(null);
  const [createCat, setCreateCat] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [deleteCat, setDeleteCat] = useState(null);
  const [saving, setSaving] = useState(false);

  const catName = (id) => skillCategories.find((c)=>c.id===id)?.name || 'Uncategorized';
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      if (q && !`${s.name} ${s.description} ${s.subcategory} ${catName(s.categoryId)}`.toLowerCase().includes(q)) return false;
      if (catFilter !== 'all' && s.categoryId !== catFilter) return false;
      return true;
    });
  }, [skills, query, catFilter, skillCategories]);
  const { pageItems, pageCount, safePage } = usePagination(filtered, 10, page);

  const skillFields = [
    { key: 'name', label: 'Skill name', required: true },
    { key: 'categoryId', label: 'Category', type: 'select', required: true, options: skillCategories.map((c)=>({value:c.id,label:c.name})) },
    { key: 'subcategory', label: 'Subcategory', required: false },
    { key: 'description', label: 'Description', type: 'textarea', required: false },
    { key: 'proficiencyScale', label: 'Proficiency scale', defaultValue: '1-5', required: true },
  ];
  const catFields = [
    { key: 'name', label: 'Category name', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: false },
    { key: 'subcategoriesText', label: 'Subcategories (comma separated)', required: false, placeholder: 'e.g. Programming, Cloud, Data' },
  ];

  const confirmDeleteSkill = async () => { setSaving(true); try { await skillService.remove(deleteSkill.id); toast('Skill removed.'); setDeleteSkill(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };
  const confirmDeleteCat = async () => { setSaving(true); try { await skillCategoryService.remove(deleteCat.id); toast('Category removed.'); setDeleteCat(null);} catch(e){ toast(e.message,'error'); } finally { setSaving(false);} };

  const skillCols = [
    { key: 'name', header: 'Skill', render: (s) => (<div><p className="font-medium text-ink">{s.name}</p><p className="text-xs text-ink-faint line-clamp-1">{s.description}</p></div>) },
    { key: 'category', header: 'Category', render: (s) => <span className="text-ink-muted">{catName(s.categoryId)}</span> },
    { key: 'subcategory', header: 'Subcategory', render: (s) => <span className="text-ink-muted">{s.subcategory || '-'}</span> },
    { key: 'scale', header: 'Scale', render: (s) => <span className="text-ink-muted">{s.proficiencyScale || '1-5'}</span> },
    { key: 'actions', header: 'Actions', render: (s) => <CrudRowActions permission="skills.write" name={`skill "${s.name}"`} onEdit={()=>setEditSkill(s)} onDelete={()=>setDeleteSkill(s)} /> },
  ];
  const catCols = [
    { key: 'name', header: 'Category', render: (c) => (<div><p className="font-medium text-ink">{c.name}</p><p className="text-xs text-ink-faint">{c.description}</p></div>) },
    { key: 'subcategories', header: 'Subcategories', render: (c) => <span className="text-ink-muted">{(c.subcategories||[]).join(', ') || '-'}</span> },
    { key: 'count', header: 'Skills', render: (c) => <span className="text-ink-muted">{skills.filter((s)=>s.categoryId===c.id).length}</span> },
    { key: 'actions', header: 'Actions', render: (c) => <CrudRowActions permission="skills.write" name={`category "${c.name}"`} onEdit={()=>setEditCat({ ...c, subcategoriesText: (c.subcategories||[]).join(', ') })} onDelete={()=>setDeleteCat(c)} /> },
  ];

  return (
    <div>
      <PageHeader title="Skills Catalog" description="Manage the skills classification system, categories, and standardized skill definitions used across the organization."
        actions={<Can permission="skills.write"><AddButton label={tab==='skills' ? 'Add Skill' : 'Add Category'} onClick={()=> tab==='skills' ? setCreateOpen(true) : setCreateCat(true)} /></Can>} />

      <div className="mb-4 flex items-center gap-2">
        <button onClick={()=>setTab('skills')} className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${tab==='skills'?'bg-accent-soft text-accent':'text-ink-muted hover:bg-elevated hover:text-ink'}`}>Skills</button>
        <button onClick={()=>setTab('categories')} className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${tab==='categories'?'bg-accent-soft text-accent':'text-ink-muted hover:bg-elevated hover:text-ink'}`}>Categories</button>
      </div>

      {tab === 'skills' ? (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <SearchBar value={query} onChange={(v)=>{setQuery(v); setPage(1);}} placeholder="Search skills..." />
            <FilterDropdown label="Category" value={catFilter} onChange={(v)=>{setCatFilter(v); setPage(1);}} options={[{value:'all',label:'All categories'}, ...skillCategories.map((c)=>({value:c.id,label:c.name}))]} />
          </div>
          <div className="rounded-lg border border-line bg-card">
            <DataTable columns={skillCols} rows={pageItems} keyField="id" emptyState={<EmptyState icon={BookOpen} title="No skills found" message="Add skills to build your catalog." />} />
            <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
          </div>
        </>
      ) : (
        <div className="rounded-lg border border-line bg-card">
          <DataTable columns={catCols} rows={skillCategories} keyField="id" emptyState={<EmptyState icon={FolderTree} title="No categories" message="Create a category to classify skills." />} />
        </div>
      )}

      <CreateRecordModal controlledOpen={createOpen} onCloseControlled={()=>setCreateOpen(false)} title="Add Skill" subtitle="Add a skill to the catalog." submitLabel="Create Skill" fields={skillFields}
        onCreate={async (data)=>{ try { await skillService.create(data); toast('Skill created.'); } catch(e){ toast(e.message,'error'); } }} />
      {editSkill && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditSkill(null)} title="Edit Skill" subtitle="Update skill details." submitLabel="Save" initialRecord={editSkill} fields={skillFields}
        onCreate={async (data)=>{ try { await skillService.update(editSkill.id, data); toast('Skill updated.'); setEditSkill(null);} catch(e){ toast(e.message,'error'); } }} />}

      <CreateRecordModal controlledOpen={createCat} onCloseControlled={()=>setCreateCat(false)} title="Add Category" subtitle="Create a skill category." submitLabel="Create Category" fields={catFields}
        onCreate={async (data)=>{ try { const subcategories = String(data.subcategoriesText||'').split(',').map((s)=>s.trim()).filter(Boolean); await skillCategoryService.create({ name:data.name, description:data.description, subcategories }); toast('Category created.'); } catch(e){ toast(e.message,'error'); } }} />
      {editCat && <CreateRecordModal controlledOpen onCloseControlled={()=>setEditCat(null)} title="Edit Category" subtitle="Update category." submitLabel="Save" initialRecord={editCat} fields={catFields}
        onCreate={async (data)=>{ try { const subcategories = String(data.subcategoriesText||'').split(',').map((s)=>s.trim()).filter(Boolean); await skillCategoryService.update(editCat.id, { name:data.name, description:data.description, subcategories }); toast('Category updated.'); setEditCat(null);} catch(e){ toast(e.message,'error'); } }} />}

      <ConfirmDialog open={Boolean(deleteSkill)} onClose={()=>setDeleteSkill(null)} onConfirm={()=>void confirmDeleteSkill()} title="Delete skill" message={deleteSkill?`Delete "${deleteSkill.name}" from the catalog?`:''} saving={saving} />
      <ConfirmDialog open={Boolean(deleteCat)} onClose={()=>setDeleteCat(null)} onConfirm={()=>void confirmDeleteCat()} title="Delete category" message={deleteCat?`Delete category "${deleteCat.name}"?`:''} saving={saving} />
    </div>
  );
}
