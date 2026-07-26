import { ElementCategory, ElementTemplate } from '../types';

export const media: ElementTemplate[] = [
  {
    id: 'el-media-01-image',
    category: ElementCategory.Media,
    name: 'Image',
    description: 'A single responsive image with rounded corners.',
    html: `<img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80" alt="" class="w-full rounded-xl object-cover" data-editable="image" />`,
    editableFields: [{ key: 'image', label: 'Image', type: 'image' }],
  },
  {
    id: 'el-media-02-video-embed',
    category: ElementCategory.Media,
    name: 'Video Embed',
    description: 'Responsive 16:9 video embed (YouTube/Vimeo iframe URL).',
    html: `<div class="w-full aspect-video rounded-xl overflow-hidden bg-slate-100"><iframe class="w-full h-full" src="about:blank" data-editable-src="video-url" title="Embedded video" allowfullscreen></iframe></div>`,
    editableFields: [{ key: 'video-url', label: 'Video embed URL', type: 'url' }],
  },
];
