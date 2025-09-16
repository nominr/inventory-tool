export function formatHistoryEntry(entry) {
    const { user, field, oldValue, newValue, date } = entry;

    const userName = user?.name || 'Unknown User';

    const formatVal = (val) => {
        if (val === null) return '(none)';
        if (typeof val === 'object') {
        try {
            return JSON.stringify(val);
        } catch {
            return '(unrenderable object)';
        }
        }
        return String(val);
    };

    const formattedOld = formatVal(oldValue);
    const formattedNew = formatVal(newValue);
    const formattedDate = new Date(date).toLocaleString();

    return `${userName} changed ${field} from ${formattedOld} to ${formattedNew} on ${formattedDate}`;
}
