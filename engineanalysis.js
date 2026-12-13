import { getNextMove } from "./montecarlotreesearch.js";
import { BoardTree, evaluateMoveOnBoardTree } from "./util.js";
import { parseArgs } from "node:util";
import { configure } from "./montecarlotreesearch.js";

function runGame(gameDepth) {
    let totalTimeSpentX = 0;
    let totalTimeSpentO = 0;
    let numberOfMovesPlayedX = 0;
    let numberOfMovesPlayedO = 0;
    const gameStats = {
        winner: ''
    };
    let currentPlayer = 'X';
    const board = new BoardTree(null, gameDepth, 0, 0);
    while (board.wonBy === '') {
        const nextMove = getNextMove(board, currentPlayer);
        if (nextMove.length === 0) {
            break;
        }
        const move = nextMove[0][0][0].split(',').map(Number)
        console.log(`${currentPlayer} played ${move}`)
        if (currentPlayer === 'X') {
            totalTimeSpentX += nextMove[2];
            numberOfMovesPlayedX++;
        }
        else {
            numberOfMovesPlayedO++;
            totalTimeSpentO += nextMove[2];
        }
        evaluateMoveOnBoardTree(currentPlayer, move, board, false);
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    }
    gameStats.winner = board.wonBy;
    gameStats.averageTimePerMoveX = totalTimeSpentX / numberOfMovesPlayedX;
    gameStats.averageTimePerMoveO = totalTimeSpentO / numberOfMovesPlayedO;
    return gameStats;
}

const mainOptions = {
    betaConstant: 1,
    //assume MC or RAVE is always true
    xSAEFormulaOptions: {
        useMC: true,
        useExploration: true,
        useRave: true
    },
    oSAEFormulaOptions: {
        useMC: true,
        useExploration: true,
        useRave: true
    },
    thinkingDuration: 100,
    thinkingRoundNumWeight: 2,
    explorationParam: Math.sqrt(2)
}

function simulateGames(numGamesToPlay = 10, gameDepth = 1, gameOptions = mainOptions) {
    configure(gameOptions)
    const aggregateStats = {
        xWins: 0,
        oWins: 0,
        draws: 0,
        averageTimePerGameX: 0,
        averageTimePerGameO: 0
    };
    let totalGameTimeX = 0;
    let totalGameTimeO = 0;
    for (let gameNum = 0; gameNum < numGamesToPlay; gameNum++) {
        console.log("gameNum: " + gameNum)
        const gameStats = runGame(gameDepth);
        totalGameTimeX += gameStats.averageTimePerMoveX
        totalGameTimeO += gameStats.averageTimePerMoveO
        if (gameStats.winner === 'X') {
            aggregateStats.xWins++;
        }
        else if (gameStats.winner === 'O') {
            aggregateStats.oWins++;
        }
        else {
            aggregateStats.draws++;
        }
    }
    aggregateStats.averageTimePerGameX = totalGameTimeX / numGamesToPlay;
    aggregateStats.averageTimePerGameO = totalGameTimeO / numGamesToPlay;
    //take game time as stat or round num with time constraint
    return aggregateStats;
}

const options = {
    numGamesToPlay: { type: 'string', short: 'n', default: '10' },
    gameDepth: { type: 'string', short: 'd', default: '2' }
};

function main() {
    const { values } = parseArgs({ args: process.argv.slice(2), options });
    const aggregateStats = simulateGames(parseInt(values.numGamesToPlay), parseInt(values.gameDepth));
    console.log(aggregateStats)
}

console.log(simulateGames(10,1))