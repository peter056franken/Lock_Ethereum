export default function getErrorMessage(err) {
    return err?.shortMessage || err?.message || "Unknown error"
}