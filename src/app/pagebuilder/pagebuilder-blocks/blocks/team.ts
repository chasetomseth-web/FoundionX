import { BlockCategory, BlockTemplate } from '../types';

export const team: BlockTemplate[] = [
  {
    id: 'team-01-grid',
    category: BlockCategory.Team,
    name: 'Team Grid',
    description: 'Even grid of team member photos, names, and roles — for an About page.',
    html: `
<section class="w-full bg-white py-20 px-6">
  <div class="max-w-5xl mx-auto">
    <h2 class="text-3xl font-semibold text-center text-slate-900" data-editable="headline">The people behind the label</h2>
    <div class="mt-12 grid sm:grid-cols-3 gap-8">
      <div class="text-center">
        <div class="mx-auto h-28 w-28 rounded-full overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=300&q=80" class="w-full h-full object-cover" data-editable="member-1-photo" /></div>
        <h3 class="mt-4 font-semibold text-slate-900" data-editable="member-1-name">Jordan Reyes</h3>
        <p class="text-sm text-slate-500" data-editable="member-1-role">Founder & Head of Product</p>
      </div>
      <div class="text-center">
        <div class="mx-auto h-28 w-28 rounded-full overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=300&q=80" class="w-full h-full object-cover" data-editable="member-2-photo" /></div>
        <h3 class="mt-4 font-semibold text-slate-900" data-editable="member-2-name">Casey Whitman</h3>
        <p class="text-sm text-slate-500" data-editable="member-2-role">Head Coach</p>
      </div>
      <div class="text-center">
        <div class="mx-auto h-28 w-28 rounded-full overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80" class="w-full h-full object-cover" data-editable="member-3-photo" /></div>
        <h3 class="mt-4 font-semibold text-slate-900" data-editable="member-3-name">Priya Nair</h3>
        <p class="text-sm text-slate-500" data-editable="member-3-role">Formulation Lead</p>
      </div>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'member-1-photo', label: 'Member 1 photo', type: 'image' },
      { key: 'member-1-name', label: 'Member 1 name', type: 'text' },
      { key: 'member-1-role', label: 'Member 1 role', type: 'text' },
      { key: 'member-2-photo', label: 'Member 2 photo', type: 'image' },
      { key: 'member-2-name', label: 'Member 2 name', type: 'text' },
      { key: 'member-2-role', label: 'Member 2 role', type: 'text' },
      { key: 'member-3-photo', label: 'Member 3 photo', type: 'image' },
      { key: 'member-3-name', label: 'Member 3 name', type: 'text' },
      { key: 'member-3-role', label: 'Member 3 role', type: 'text' },
    ],
  },
  {
    id: 'team-02-featured-spotlight',
    category: BlockCategory.Team,
    name: 'Featured Team Spotlight',
    description: 'Single team member profile with a larger photo and bio — good for a founder or coach spotlight.',
    html: `
<section class="w-full bg-slate-50 py-20 px-6">
  <div class="max-w-4xl mx-auto grid md:grid-cols-3 gap-10 items-center">
    <div class="md:col-span-1 rounded-2xl overflow-hidden aspect-square bg-slate-200">
      <img src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=500&q=80" class="w-full h-full object-cover" data-editable="photo" />
    </div>
    <div class="md:col-span-2">
      <p class="text-sm font-semibold text-slate-500 uppercase tracking-wide" data-editable="role">Founder</p>
      <h3 class="mt-1 text-2xl font-semibold text-slate-900" data-editable="name">Jordan Reyes</h3>
      <p class="mt-4 text-slate-600 leading-relaxed" data-editable="bio">Former competitive powerlifter turned formulator. Started this brand after getting tired of labels that didn't match what was in the bottle — now every batch is tested and published before it ships.</p>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'photo', label: 'Photo', type: 'image' },
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'bio', label: 'Bio', type: 'richtext' },
    ],
  },
];
