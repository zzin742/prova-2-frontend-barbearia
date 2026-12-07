import { initials } from "../utils/format"

type AvatarProps = { name: string; src?: string | null; size?: number }

export default function Avatar({ name, src = null, size = 36 }: AvatarProps) {
    const style = { width: size, height: size, fontSize: Math.round(size * 0.38) }

    if (src) {
        return <img className="avatar" src={src} alt={name} style={style} />
    }

    return <span className="avatar avatar-initials" style={style} aria-hidden="true">{initials(name)}</span>
}
