/** Error message from the server, shown above the submit button. */
export function FormAlert({ message }: { message: string | null }) {
  if (!message) return null

  return (
    <p
      role="alert"
      className="border-l-2 border-red-700 bg-red-50/70 py-2.5 pl-3.5 pr-3 text-[13px] text-red-800"
    >
      {message}
    </p>
  )
}
