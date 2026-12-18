type UserOption = { id: string | number; fullName: string }

/** Preserve selected IDs even when a user is absent from the loaded user list. */
export function resolveSelectedUsers(ids: (string | number)[] | null | undefined, users: UserOption[]): UserOption[] {
  return (ids || []).map(id => users.find(user => String(user.id) === String(id)) || { id, fullName: `User ${id} (unavailable)` })
}

export function selectedUserIds(users: UserOption[]): string[] {
  return users.map(user => String(user.id))
}
