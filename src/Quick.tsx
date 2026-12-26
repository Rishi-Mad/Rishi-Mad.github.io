import { contacts, folders, person, projectsIn, skills, type FolderId } from './content'

/** One plain page for people who only want the facts. */
export function Quick() {
  return (
    <main className="quick">
      <header>
        <h1>{person.name}</h1>
        <p>{person.headline}</p>
        <nav aria-label="Contact and views">
          {contacts.map(({ label, href }) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}
          <a href="#meadow">See the desktop version</a>
        </nav>
      </header>
      <dl>
        {[...person.facts, ...skills].map(([term, detail]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
      {(Object.keys(folders) as FolderId[]).map((id) => (
        <section key={id}>
          <h2>{folders[id].about}</h2>
          {projectsIn(id).map((project) => (
            <article key={project.slug}>
              <h3>{project.title}</h3>
              <p className="quiet">
                {project.status}. {project.built}.
              </p>
              <p>{project.summary}</p>
              <ul>
                {project.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      ))}
    </main>
  )
}
