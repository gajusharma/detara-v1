// Only use saved customer names, never an email address as a display name.
function usableName(value) {
  if (typeof value !== "string") return "";
  const name = value.trim().replace(/\s+/g, " ");
  return name.includes("@") ? "" : name;
}

export function customerName(user, orders = []) {
  const md = user?.user_metadata || {};
  const saved =
    usableName(md.full_name) ||
    [usableName(md.first_name), usableName(md.last_name)]
      .filter(Boolean)
      .join(" ") ||
    usableName(md.name) ||
    [usableName(md.given_name), usableName(md.family_name)]
      .filter(Boolean)
      .join(" ");
  if (saved) return saved;

  // Earlier customers may have no profile name yet. Use their own matching
  // checkout contact name, not somebody else's order or delivery recipient.
  const email =
    typeof user?.email === "string" ? user.email.trim().toLowerCase() : "";
  if (!email || !user?.id) return "";
  for (const order of orders) {
    if (
      order.owner_id === user.id &&
      typeof order.customer?.email === "string" &&
      order.customer.email.trim().toLowerCase() === email
    ) {
      const contact = usableName(order.customer.name);
      if (contact) return contact;
    }
  }
  return "";
}
