import { siteAppearance, sitePalettes } from '../../shared/appearance.js';
import { CheckField, useEditor } from './fields.jsx';

export default function AppearanceSettings({ value, change }) {
  const { copy } = useEditor();
  const { palette, sky } = siteAppearance(value);
  return <section className="editor-section editor-stack">
    <p className="editor-hint">{copy.appearanceHint}</p>
    <fieldset className="editor-palette">
      <legend>{copy.appearancePalette}</legend>
      <div className="editor-palette-options">
        {sitePalettes.map(id => <label key={id} className="editor-palette-option" data-selected={id === palette}>
          <input type="radio" name="site-palette" value={id} checked={id === palette}
            onChange={() => change({palette:id})} />
          <span className="editor-palette-swatch" data-palette={id} aria-hidden="true">
            <i /><i /><i />
          </span>
          <span>{copy['palette' + id[0].toUpperCase() + id.slice(1)]}</span>
        </label>)}
      </div>
    </fieldset>
    <CheckField label={copy.appearanceSky} checked={sky} change={visible => change({sky:visible})} />
    <p className="editor-hint">{copy.appearanceSkyHint}</p>
  </section>;
}
