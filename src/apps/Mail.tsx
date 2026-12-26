import { contacts } from '../content'

export function Mail() {
  return (
    <div className="mail">
      <p>Hiring for ASIC design, verification or embedded work? Write to me.</p>
      <dl>
        {contacts.map(({ label, text, href }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <a href={href} target="_blank" rel="noreferrer">
                {text}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
