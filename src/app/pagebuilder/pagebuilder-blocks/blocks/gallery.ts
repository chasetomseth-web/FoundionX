import { BlockCategory, BlockTemplate } from '../types';

export const gallery: BlockTemplate[] = [
  {
    id: 'gallery-01-even-grid',
    category: BlockCategory.Gallery,
    name: 'Even Grid Gallery',
    description: 'Uniform 3-column image grid with equal-height crops — best for product or lifestyle photo sets.',
    html: `
<section class="w-full bg-white py-16 px-6">
  <div class="max-w-6xl mx-auto">
    <h2 class="text-2xl font-semibold text-slate-900 text-center" data-editable="headline">In the gym</h2>
    <div class="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
      <div class="aspect-square rounded-lg overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=500&q=80" class="w-full h-full object-cover" data-editable="image-1" /></div>
      <div class="aspect-square rounded-lg overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=500&q=80" class="w-full h-full object-cover" data-editable="image-2" /></div>
      <div class="aspect-square rounded-lg overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=500&q=80" class="w-full h-full object-cover" data-editable="image-3" /></div>
      <div class="aspect-square rounded-lg overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=500&q=80" class="w-full h-full object-cover" data-editable="image-4" /></div>
      <div class="aspect-square rounded-lg overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1584735175315-9d5df23860e6?auto=format&fit=crop&w=500&q=80" class="w-full h-full object-cover" data-editable="image-5" /></div>
      <div class="aspect-square rounded-lg overflow-hidden bg-slate-100"><img src="https://images.unsplash.com/photo-1554284126-aa88f22d8b74?auto=format&fit=crop&w=500&q=80" class="w-full h-full object-cover" data-editable="image-6" /></div>
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'image-1', label: 'Image 1', type: 'image' },
      { key: 'image-2', label: 'Image 2', type: 'image' },
      { key: 'image-3', label: 'Image 3', type: 'image' },
      { key: 'image-4', label: 'Image 4', type: 'image' },
      { key: 'image-5', label: 'Image 5', type: 'image' },
      { key: 'image-6', label: 'Image 6', type: 'image' },
    ],
  },
  {
    id: 'gallery-02-masonry',
    category: BlockCategory.Gallery,
    name: 'Masonry Gallery',
    description: 'Staggered-height columns using CSS columns for a masonry look — good for varied, candid photo sets.',
    html: `
<section class="w-full bg-white py-16 px-6">
  <div class="max-w-5xl mx-auto">
    <h2 class="text-2xl font-semibold text-slate-900 text-center" data-editable="headline">Customer photos</h2>
    <div class="mt-8 columns-2 sm:columns-3 gap-3 [&>*]:mb-3">
      <img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=500&q=80" class="w-full rounded-lg break-inside-avoid" data-editable="image-1" />
      <img src="https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=500&q=80" class="w-full rounded-lg break-inside-avoid" data-editable="image-2" />
      <img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=500&q=80" class="w-full rounded-lg break-inside-avoid" data-editable="image-3" />
      <img src="https://images.unsplash.com/photo-1584735175315-9d5df23860e6?auto=format&fit=crop&w=500&q=80" class="w-full rounded-lg break-inside-avoid" data-editable="image-4" />
      <img src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=500&q=80" class="w-full rounded-lg break-inside-avoid" data-editable="image-5" />
    </div>
  </div>
</section>`.trim(),
    editableFields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'image-1', label: 'Image 1', type: 'image' },
      { key: 'image-2', label: 'Image 2', type: 'image' },
      { key: 'image-3', label: 'Image 3', type: 'image' },
      { key: 'image-4', label: 'Image 4', type: 'image' },
      { key: 'image-5', label: 'Image 5', type: 'image' },
    ],
  },
];
