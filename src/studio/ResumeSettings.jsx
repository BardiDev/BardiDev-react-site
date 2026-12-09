import { newId } from './media.js';
import { emptyResume } from '../../shared/site-model.js';
import { CheckField, Field, LocalField, UploadField, useEditor } from './fields.jsx';

export default function ResumeSettings({ value = emptyResume(), change }) {
  const { copy, local } = useEditor();
  const patch = (fields, asset) => change(current => ({...current, ...fields}), asset);
  const updateExperience = (id, fields) => change(current => ({
    ...current, experience:current.experience.map(item => item.id === id ? {...item, ...fields} : item)
  }));

  function addExperience() {
    const item = {id:newId(), role:{}, organization:{}, location:{}, period:{}, description:{}, url:''};
    change(current => ({...current, experience:[...current.experience, item]}));
  }

  function moveExperience(index, distance) {
    change(current => {
      const experience = [...current.experience];
      const [item] = experience.splice(index, 1);
      experience.splice(index + distance, 0, item);
      return {...current, experience};
    });
  }

  return <details className="editor-section">
    <summary>{copy.resume}</summary>
    <div className="editor-stack">
      <p className="editor-hint">{copy.resumeHint}</p>
      <CheckField label={copy.publishResume} checked={value.published} change={published => patch({published})} />
      <LocalField label={copy.resumeSummary} value={value.summary} multiline change={summary => patch({summary})} />
      <Field label={copy.resumeUrl}>
        <input type="text" dir="ltr" value={value.document} onChange={event => patch({document:event.target.value})} />
      </Field>
      <UploadField kind="pdf" path={value.document} ready={(document, asset) => patch({document}, asset)} />
      {value.document && <button type="button" className="editor-text" onClick={() => patch({document:''})}>{copy.removeResumeFile}</button>}
      <h3>{copy.workHistory}</h3>
      {value.experience.map((item, index) => <details className="editor-group resume-editor-entry" key={item.id}>
        <summary>{local(item.role) || copy.newExperience}</summary>
        <div className="editor-stack">
          <div className="editor-row">
            <LocalField label={copy.workRole} value={item.role} change={role => updateExperience(item.id, {role})} />
            <LocalField label={copy.workOrganization} value={item.organization} change={organization => updateExperience(item.id, {organization})} />
          </div>
          <div className="editor-row">
            <LocalField label={copy.workLocation} value={item.location} change={location => updateExperience(item.id, {location})} />
            <LocalField label={copy.workPeriod} value={item.period} change={period => updateExperience(item.id, {period})} />
          </div>
          <LocalField label={copy.workDescription} value={item.description} multiline
            change={description => updateExperience(item.id, {description})} />
          <Field label={copy.workWebsite}>
            <input type="url" dir="ltr" value={item.url} onChange={event => updateExperience(item.id, {url:event.target.value})} />
          </Field>
          <div className="editor-header-tools">
            <button type="button" className="editor-text" disabled={index === 0} onClick={() => moveExperience(index, -1)}>{copy.up}</button>
            <button type="button" className="editor-text" disabled={index === value.experience.length - 1}
              onClick={() => moveExperience(index, 1)}>{copy.down}</button>
            <button type="button" className="editor-text danger-text"
              onClick={() => change(current => ({...current, experience:current.experience.filter(entry => entry.id !== item.id)}))}>{copy.delete}</button>
          </div>
        </div>
      </details>)}
      <button type="button" className="button button-secondary" disabled={value.experience.length >= 24} onClick={addExperience}>
        {copy.addExperience}
      </button>
    </div>
  </details>;
}
