'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import Select from '@/components/Select';
import { Section, Table, Status, Field, useData, useRun, fmtDate, inputStyle, readImage } from './ui';
import { useToast } from '../Toast';

// Site content > Blog (ADM-53): write, edit, publish and unpublish posts, and set or change each post's picture.
// Published posts show on the News page once their publish date has come.
const BLANK = { title: '', slug: '', category: '', publish_at: '', status: 'draft', body: '', image_url: '' };

export default function BlogPosts() {
  const list = useData('/admin/content/blog_posts');
  const run = useRun(list.reload);
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null: new post; a number: that post's id
  const [draft, setDraft] = useState(BLANK);
  const [preview, setPreview] = useState(''); // picture shown in the form: the saved one or the new upload
  const [removePic, setRemovePic] = useState(false);
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });

  function startNew() {
    setEditing(null); setDraft(BLANK); setPreview(''); setRemovePic(false);
  }
  function startEdit(p) {
    setEditing(p.id);
    setDraft({ title: p.title || '', slug: p.slug || '', category: p.category || '', publish_at: String(p.publish_at || '').slice(0, 10), status: p.status || 'draft', body: p.body || '', image_url: '' });
    setPreview(p.image_url || '');
    setRemovePic(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function pickPicture(file) {
    if (!file) return;
    try {
      const url = await readImage(file, 1800);
      setDraft((d) => ({ ...d, image_url: url }));
      setPreview(url);
      setRemovePic(false);
    } catch (e) {
      toast(e.message, true);
    }
  }

  async function save(e, status) {
    e.preventDefault();
    const body = { ...draft };
    if (status) body.status = status;
    if (!body.image_url) delete body.image_url; // no new picture: keep the saved one
    if (removePic) { body.image_url = ''; body.remove_image_url = true; }
    if (!body.publish_at) delete body.publish_at;
    const ok = await run(
      () => (editing ? api(`/admin/content/blog_posts/${editing}`, { method: 'PUT', body }) : api('/admin/content/blog_posts', { method: 'POST', body })),
      body.status === 'published' ? (editing ? 'Post saved and published.' : 'Post published.') : editing ? 'Post saved.' : 'Draft saved.'
    );
    if (ok) startNew();
  }

  const setStatus = (p, status) => run(() => api(`/admin/content/blog_posts/${p.id}`, { method: 'PUT', body: { status } }), status === 'published' ? 'Post published.' : 'Post unpublished. It is hidden from the News page.');

  return (
    <>
      <Section
        title={editing ? 'Edit post' : 'New post'}
        actions={editing && <button className="btn ghost small-btn" type="button" onClick={startNew}>Cancel</button>}
      >
        <form onSubmit={(e) => save(e)} style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <Field label="Title"><input required style={inputStyle} value={draft.title} onChange={set('title')} /></Field>
            <Field label="Category" hint="For example Tour, Vendors or Community."><input style={inputStyle} value={draft.category} onChange={set('category')} /></Field>
            <Field label="Publish on" hint="Leave empty for today. A future date waits until then."><input type="date" style={inputStyle} value={draft.publish_at} onChange={set('publish_at')} /></Field>
            <Field label="Link name" hint="Made from the title if empty."><input style={inputStyle} value={draft.slug} placeholder="summer-tour-2026" onChange={set('slug')} /></Field>
          </div>
          <Field label="Picture" hint="Shown at the top of the post and on its card on the News page.">
            {preview && !removePic && <img src={preview} alt="" style={{ maxWidth: 320, maxHeight: 180, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--line)' }} />}
            <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <label className="btn ghost small-btn" style={{ cursor: 'pointer' }}>
                {preview && !removePic ? 'Change picture' : 'Upload picture'}
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { pickPicture(e.target.files[0]); e.target.value = ''; }} />
              </label>
              {preview && !removePic && (
                <button type="button" className="btn ghost small-btn" onClick={() => { setRemovePic(true); setDraft((d) => ({ ...d, image_url: '' })); }}>Remove picture</button>
              )}
              {removePic && <span className="muted" style={{ fontSize: 13 }}>The picture will be removed when you save.</span>}
            </span>
          </Field>
          <Field label="Post" hint="Write in plain text. Leave an empty line between paragraphs.">
            <textarea required rows={12} style={{ ...inputStyle, lineHeight: 1.6 }} value={draft.body} onChange={set('body')} />
          </Field>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <Field label="Status">
              <Select style={{ ...inputStyle, minWidth: 160 }} value={draft.status} onChange={set('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
            <div style={{ alignSelf: 'end', display: 'flex', gap: 8 }}>
              <button className="btn btn-ink" type="submit">{editing ? 'Save' : draft.status === 'published' ? 'Publish' : 'Save draft'}</button>
            </div>
          </div>
        </form>
      </Section>

      <Table
        cols={[
          { key: 'image_url', label: 'Picture', render: (p) => (p.image_url ? <img src={p.image_url} alt="" style={{ width: 72, height: 48, objectFit: 'cover', borderRadius: 6, display: 'block' }} /> : <span className="muted">None</span>) },
          { key: 'title', label: 'Title' },
          { key: 'category', label: 'Category' },
          { key: 'publish_at', label: 'Publish date', render: (p) => fmtDate(p.publish_at) },
          { key: 'status', label: 'Status', render: (p) => <Status value={p.status} /> },
          { key: 'actions', label: '', render: (p) => (
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button className="btn ghost small-btn" type="button" onClick={() => startEdit(p)}>Edit</button>
              {p.status === 'published'
                ? <button className="btn ghost small-btn" type="button" onClick={() => setStatus(p, 'draft')}>Unpublish</button>
                : <button className="btn ghost small-btn" type="button" onClick={() => setStatus(p, 'published')}>Publish</button>}
              {p.status === 'published' && <a className="btn ghost small-btn" href={`/news/${p.slug}`} target="_blank" rel="noopener">View</a>}
              <button className="btn ghost small-btn" type="button" onClick={() => { if (window.confirm(`Delete "${p.title}"? This cannot be undone.`)) run(() => api(`/admin/content/blog_posts/${p.id}`, { method: 'DELETE' }), 'Post deleted.'); }}>Delete</button>
            </span>) },
        ]}
        rows={list.data || []}
        empty="No blog posts yet. Write the first one above."
      />
    </>
  );
}
