let remaining = max(0, 100 - used)
let projected: Date?
if used >= 99.5 {
    projected = now
} else if daily > 0.05 {
    projected = now.addingTimeInterval((remaining / daily) * 86400)
} else {
    projected = nil
}

let kind: PaceKind
let ratio = used / max(expected, 1)
if used >= 96 {
    kind = .depleted
} else if used < 1.5, elapsed < 12 * 3600 {
    kind = .unknown
} else if let projected, projected < end.addingTimeInterval(-2 * 86400), ratio >= 1.15 {
    kind = ratio >= 1.7 ? .burning : .hot
} else if ratio < 0.8 {
    kind = .comfortable
} else if ratio < 1.2 {
    kind = .onTrack
} else if ratio < 1.7 {
    kind = .hot
} else {
    kind = .burning
}
