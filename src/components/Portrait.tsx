import type { Id } from '../types'
import { characters } from './charactersPreview'

export function Portrait({ id }: { id: Id }) {
  const character = characters[id]
  return (
    <div className="portrait" aria-hidden="true">
      <span className="silhouette" />
      {character.portrait && (
        <img src={character.portrait} alt="" onError={event => { event.currentTarget.hidden = true }} />
      )}
    </div>
  )
}
