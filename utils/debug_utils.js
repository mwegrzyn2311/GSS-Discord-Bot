function debugLogRecentEps(recentEpisodes) {
    recentEpisodes.forEach((ep, epName) => {
        console.log(`Episode: ${epName}`);
        ep.allFragments.forEach((fragment, fragmentNo) => console.log(fragment));
    });
}

module.exports = {debugLogRecentEps}
