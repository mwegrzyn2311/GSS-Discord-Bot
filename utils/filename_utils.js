function epNameToPossibleFilenames(epName) {
    let res = [];
    res.push(epName);

    const wordsFromEpName = epName.split(/\s+/);
    const firstLetters = wordsFromEpName
        .map(word => word[0])
        .join('')
    res.push(firstLetters);
    const firstLettersIgnoreLowercase = wordsFromEpName
        .map(word => word[0])
        .filter(wordLetter => wordLetter && wordLetter.toLowerCase() !== wordLetter)
        .join('')
    res.push(firstLettersIgnoreLowercase);
    const wordSubsets = wordsFromEpName
        .reduce(
            (subsets, value) => subsets.concat(
                subsets.map(set => [...set, value])
            ),
            [[]])
        .filter(subset => subset.length > 0);
    const IGNORED_FILENAMES = ["the", "a", "an", "of", "ofthe"];
    const wordSubsetsConcatted = wordSubsets
        .map(wordSubset => wordSubset.join(''))
        .filter(name => name && !IGNORED_FILENAMES.includes(name.toLowerCase()));
    res = res.concat(wordSubsetsConcatted);
    return res;
}

// TODO: Review if it works correctly
/**
 * Supported formats are: cz1_cz2, cz1_2, cz1-2, cz1_cz2_3-4, etc.
 */
function getFragmentNumsFromFilename(filename) {
    let res = [];
    for (let czAndNum of (filename.match(/cz\d([-_]\d)*/g) || [])) {
        for (let num of (czAndNum.match(/\d/g)) || []) {
            res.push(parseInt(num))
        }
    }
    // If there is only one fragment, it should return [1]
    return res.length === 0 ? [1] : res;
}


/**
 * Finds the key (`<epName>_<epNum>`) of the episode from `recentEpisodes` that the given translation file belongs to.
 * Returns "" if no episode matches.
 *
 * Primary: match by the file code from the #to-do message ("kod pliku"), e.g. `AIN2_cz1.sbv` or `AIN_2_cz1-2.sbv`.
 * Fallback: match by a name deduced from the episode name (see epNameToPossibleFilenames).
 *
 * @param {string} filename
 * @param {Map<string, {name: string, epNumber: string, code?: string}>} recentEpisodes
 */
function getEpNameFromFilenameAndCurrEpisodes(filename, recentEpisodes) {
    const episodes = [...recentEpisodes];
    for (let [epKey, episode] of episodes) {
        if (episode.code && fileMatchesCode(filename, episode.code, parseInt(episode.epNumber))) {
            return epKey;
        }
    }

    // FIXME: Because of potential problems with filenames, we ignore digits and dashes - but that should not be a problem as long
    //  as there are no games at the same time like: OsomGejm1 and OsomGejm2 (which is insanely unlikely)
    // TODO: Add doc about how it is, so to speak, calculated
    const numFromFilename = getEpNumFromFilename(filename);
    const nameFromFilename = filename
        .split("_")[0]
        .replaceAll(/[-\d]+/g, "")
        .split(".sbv")[0];
    for (let [epKey, episode] of episodes) {
        if (numFromFilename === parseInt(episode.epNumber) && epNameToPossibleFilenames(episode.name).includes(nameFromFilename)) {
            return epKey;
        }
    }
    return "";
}

/**
 * Filename has to start with the code (case-insensitive), optionally followed by `_` or `-`, and then the episode number.
 * The code itself may contain digits (e.g. `G1E`), so the number is read from what follows the code.
 */
function fileMatchesCode(filename, code, epNum) {
    if (!filename.toLowerCase().startsWith(code.toLowerCase())) {
        return false;
    }
    const numMatch = filename.substring(code.length).match(/^[-_]?(\d+)/);
    return numMatch !== null && parseInt(numMatch[1]) === epNum;
}


function getEpNumFromFilename(filename) {
    const filenameWithoutExtension = filename.split(".sbv")[0];
    if (isNaN(filenameWithoutExtension.split("_")[1])) {
        return parseInt(filenameWithoutExtension.split("_")[0].replaceAll(/\D/g, ""));
    } else {
        return parseInt(filenameWithoutExtension.split("_")[1]);
    }
}

module.exports = {epNameToPossibleFilenames, getFragmentNumsFromFilename, getEpNameFromFilenameAndCurrEpisodes}
