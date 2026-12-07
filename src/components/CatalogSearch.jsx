import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formattingLocale } from '../../shared/localization.js';
import { portfolioMatches, portfolioTags, portfolioTools, searchKey } from '../../shared/portfolio.js';
import { useLanguage } from '../i18n.jsx';

const fields = {q: 120, tool: 75, tag: 60, topic: 85};

function uniqueLabels(labels, lang) {
  return [...new Map(labels.filter(Boolean).map(label => [searchKey(label), label])).values()]
    .sort((first, second) => first.localeCompare(second, lang))
    .map(label => ({value:label, label}));
}

export function useCatalogSearch(entries) {
  const { site, lang, text, t } = useLanguage();
  const locale = formattingLocale(lang);
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(Object.entries(fields).map(([key, length]) =>
    [key, (params.get(key) || '').slice(0, length)]));
  const catalog = site.toolCatalog || [];
  const tools = new Map(entries.flatMap(entry => portfolioTools(entry, catalog)).map(tool => [tool.id, tool]));
  const toolOptions = [...tools.values()].filter(tool => tool.kind !== 'social')
    .map(tool => ({value:tool.id, label:text(tool.name), kind:tool.kind}))
    .sort((first, second) => first.label.localeCompare(second.label, locale));
  const tagOptions = uniqueLabels(entries.flatMap(entry => portfolioTags(entry, lang, site.defaultLanguage)), locale);
  const topicOptions = uniqueLabels(entries.map(entry => text(entry.topic)), locale);

  function set(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, {replace:name === 'q'});
  }

  return {
    values,
    options: [
      {name:'topic', label:t.topicFilter, all:t.allTopics, choices:topicOptions},
      {name:'tool', label:t.softwareFilter, all:t.allSoftware, choices:toolOptions, groups:[
        ['software', t.software], ['skill', t.skills], ['language', t.codingLanguages]
      ]},
      {name:'tag', label:t.tags, all:t.allTags, choices:tagOptions}
    ],
    active: Boolean(searchKey(values.q) || values.tool || values.tag || values.topic),
    category: params.get('category'),
    matches: entry => portfolioMatches(entry, catalog, {...values, query:values.q}),
    set,
    clear: () => setParams({})
  };
}

function filterOption({value, label}) {
  return <option key={value} value={value}>{label}</option>;
}

function FilterSelect({ filter, value, change, showEmpty }) {
  const empty = !filter.choices.length && !value;
  if (empty && !showEmpty) return null;
  return <label className="portfolio-search-field portfolio-tool-filter">
    <span>{filter.label}</span>
    <select value={value} disabled={empty} onChange={event => change(filter.name, event.target.value)}>
      <option value="">{filter.all}</option>
      {value && !filter.choices.some(option => option.value === value) && <option value={value}>{value}</option>}
      {filter.groups ? filter.groups.map(([kind, label]) => {
        const options = filter.choices.filter(choice => choice.kind === kind);
        return options.length > 0 && <optgroup key={kind} label={label}>{options.map(filterOption)}</optgroup>;
      }) : filter.choices.map(filterOption)}
    </select>
  </label>;
}

export default function CatalogSearch({ search, title, hint, count, categoryActive = false, library = false, children }) {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(search.active);
  useEffect(() => {
    if (search.active) setOpen(true);
  }, [search.active]);

  return <div className="portfolio-filters">
    <details className="catalog-search" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>
        <span className="search-symbol" aria-hidden="true" />
        <span>{title}</span>
        <span className="filter-indicator" aria-hidden="true" hidden={!search.active} />
        <span className="search-chevron" aria-hidden="true" />
      </summary>
      <div className="portfolio-search" role="search" aria-label={title}>
        <label className="portfolio-search-field">
          <span>{t.searchTerm}</span>
          <input type="search" placeholder={hint} value={search.values.q} maxLength={fields.q} dir="auto"
            onChange={event => search.set('q', event.target.value)} />
        </label>
        {search.options.map(filter => <FilterSelect filter={filter} key={filter.name} value={search.values[filter.name]}
          change={search.set} showEmpty={library && filter.name === 'topic'} />)}
      </div>
    </details>
    {children}
    {(search.active || categoryActive) && <div className="portfolio-search-summary">
      <p role="status">{count.toLocaleString(formattingLocale(lang)) + ' ' + t[count === 1 ? 'catalogResult' : 'catalogResults']}</p>
      {search.values.tag && <span className="search-tag"><span aria-hidden="true">#</span><bdi>{search.values.tag}</bdi></span>}
      <button type="button" className="inline-link reset-filters" onClick={search.clear}>{t.clearFilters}</button>
    </div>}
  </div>;
}
