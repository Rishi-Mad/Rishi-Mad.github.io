import { useState } from 'react'
import { folders, projectsIn, type FolderId } from '../content'

export function Folder({ id }: { id: FolderId }) {
  const files = projectsIn(id)
  const [selected, setSelected] = useState(files[0])

  return (
    <div className="folder">
      <nav aria-label={`${folders[id].title} projects`}>
        <p>{folders[id].about}</p>
        {files.map((file) => (
          <button key={file.slug} aria-pressed={file === selected} onClick={() => setSelected(file)}>
            {file.title}
          </button>
        ))}
      </nav>
      <article key={selected.slug}>
        <h2>{selected.title}</h2>
        <p className="quiet">{selected.status}</p>
        <p>{selected.summary}</p>
        <ul>
          {selected.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p>
          <strong>Built with</strong> {selected.built}
        </p>
        {selected.link && (
          <a href={selected.link} target="_blank" rel="noreferrer">
            View {selected.title} on GitHub
          </a>
        )}
      </article>
    </div>
  )
}
