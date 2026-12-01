const numberReactionsRegexp = /1️⃣|2️⃣|3️⃣|4️⃣|5️⃣|6️⃣|7️⃣|8️⃣|9️⃣|0️⃣/g
const reactionToNumberMap = new Map([
    ["1️⃣", 1], ["2️⃣", 2], ["3️⃣", 3], ["4️⃣", 4], ["5️⃣", 5], ["6️⃣", 6], ["7️⃣", 7], ["8️⃣", 8], ["9️⃣", 9], ["0️⃣", 0]
]);

/**
 * Expected format of the first line of a #to-do message, e.g.:
 * `@everyone **Am I Nima #2** (kod pliku: AIN)`
 * `@everyone **Silver Pines #21 (część 2. finału)** (kod pliku: SP)` - anything after the number (until `**`) is ignored
 * Episode number is the first `#<digits>` occurrence, e.g. `**Silver Pines #21 (część #2)**` -> name: "Silver Pines", number: 21
 * `code` stops at the first `)` so that anything after the "kod pliku" parenthesis is not captured.
 */
const todoMessageRegexp = /@everyone \*\*(?<ep_name>.*?) #(?<ep_number>\d+)[^*]*\*\*.*\(kod pliku: (?<code>[^)]+)\).*/;

/**
 * @returns {{epName: string, epNum: string, code: string} | undefined}
 */
function parseTodoMessage(content) {
    const match = content.match(todoMessageRegexp);
    if (!match) {
        return undefined;
    }
    return {
        epName: match.groups.ep_name.trim(),
        epNum: match.groups.ep_number,
        code: match.groups.code.trim(),
    };
}

module.exports = {numberReactionsRegexp, reactionToNumberMap, todoMessageRegexp, parseTodoMessage}
