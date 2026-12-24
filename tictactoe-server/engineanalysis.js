import { configuration, getNextMove } from "./montecarlotreesearch.js";
import { BoardTree, evaluateMoveOnBoardTree, getAvailableMoves } from "./util.js";
import { parseArgs } from "node:util";
import { configure, MonteCarloTree } from "./montecarlotreesearch.js";
import { STATUS_CODES } from "node:http";
import _ from "lodash";

function runGame(gameDepth) {
    let totalTimeSpentX = 0;
    let totalTimeSpentO = 0;
    let numberOfMovesPlayedX = 0;
    let numberOfMovesPlayedO = 0;
    const moveList = [];
    const gameStats = {
        winner: ''
    };
    let currentPlayer = 'X';
    const board = new BoardTree(null, gameDepth, 0, 0);
    let rootNode = null;//new MonteCarloTree(currentPlayer === 'X' ? 'O' : 'X', getAvailableMoves(board))
    while (board.wonBy === '') {
        const nextMove = getNextMove(board, currentPlayer, moveList, rootNode);
        if (nextMove.length === 0) {
            break;
        }
        if (rootNode) {
            rootNode = rootNode.children.find(child => child.move.join(',') === nextMove[0][0][0]);
        }
        const move = nextMove[0][0][0].split(',').map(Number)
        moveList.push(move);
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

function simulateGames(numGamesToPlay = 10, gameDepth = 1, gameOptions = {}) {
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
    numGamesToPlay: { type: 'string', short: 'n', default: '50' },
    gameDepth: { type: 'string', short: 'd', default: '1' },
    sweepAmount: { type: 'string', short: 'a', default: '1' }
};

const testCase = {
    position: {
        moveList: [[0,0], [1,1], [2,2]]
    },
    acceptableResponses: [
        [0,1], [1,0], [2,1], [1,2]
    ],
    botToken: "O"
}

const testCase2 = {
    position: {
        moveList: [[1,1], [0,0], [2,2]]
    },
    acceptableResponses: [
        [0,2], [2,0]
    ],
    botToken: "O"
}

function testConfig(testCase, gameDepth, config) {
    configure(config);
    const board = new BoardTree(null, gameDepth, 0, 0);
    const nextMove = getNextMove(board, testCase.botToken, testCase.position.moveList)[0][0][0].split(",").map(Number);
    return testCase.acceptableResponses.some((move) => (_.isEqual(move, nextMove)));
}

function findLowestRoundNumLegacy(roundNum, gameDepth, numberOfGamesPerTest, expectedOutcome) {
    let stats = expectedOutcome;
    let increment = -(roundNum / 6);
    if (-increment >= roundNum) {
        console.log("??")
    }
    while (increment < -50) {
        while (stats.xWins === expectedOutcome.xWins && stats.draws === expectedOutcome.draws && roundNum > -increment) {
            roundNum += increment;
            stats = simulateGames(numberOfGamesPerTest, gameDepth, { oSAEFormulaOptions: { ...configuration.oSAEFormulaOptions, roundNum: roundNum } });
        }
        console.log(`critical roundNum reached: ${JSON.stringify(stats)}, round: ${roundNum}, inc: ${increment}`)
        stats = expectedOutcome;
        roundNum -= increment;
        increment = increment / 2;
    }
    return roundNum;
}

function findLowestRoundNum(roundNum, gameDepth, testCount, testCase) {
    let increment = -(roundNum / 6);
    let passedTest = true;
    while (increment < -50) {
        while (roundNum > 0 && passedTest) {
            for (let testNum = 0; testNum < testCount; testNum++) {
                passedTest = passedTest && testConfig(testCase, gameDepth, {
                    [testCase.botToken.toLowerCase()+'SAEFormulaOptions']: {
                        ...configuration[testCase.botToken.toLowerCase()+'SAEFormulaOptions'],
                        roundNum: roundNum
                    }
                })
            }
            if (passedTest) {
                roundNum += increment;
                console.log(roundNum);
            }
        }
        roundNum -= increment;
        increment = increment / 2; 
    }
    return roundNum;
}

function tuneExploration(gameDepth, testCount, expectedOutcome) {
    let increment = 0.1
    let explorationParam = configuration.xSAEFormulaOptions.explorationParam
}

function main() {
    const { values } = parseArgs({ args: process.argv.slice(2), options });
    const allStats = []
    const numberOfGamesPerTest = parseInt(values.numGamesToPlay);
    const gameDepth = parseInt(values.gameDepth);
    const sweepAmount = parseInt(values.sweepAmount);
    const localConfig = {
        betaConstant: configuration.xSAEFormulaOptions.betaConstant,
        explorationConstant: configuration.xSAEFormulaOptions.explorationParam,
        roundNum: configuration.xSAEFormulaOptions.roundNum,
        useRave: configuration.xSAEFormulaOptions.useRave
    }
    const expectedOutcome = {
        xWins: 0,
        oWins: 0,
        draws: numberOfGamesPerTest
    }
    const expectedOutcome2 = {
        xWins: numberOfGamesPerTest,
        oWins: 0,
        draws: 0
    }
    let incrementOfTheConstantThatWeAreChanging = .1;
    console.log('finding round num')
    //localConfig.roundNum = findLowestRoundNumLegacy(localConfig.roundNum, gameDepth, numberOfGamesPerTest, expectedOutcome);
    localConfig.roundNum = Math.round(findLowestRoundNum(localConfig.roundNum, gameDepth, 20, testCase2));
    for (let sweepNumber = 0; sweepNumber < sweepAmount; sweepNumber++) {
        console.log("sweep number: " + sweepNumber)
        for (const changingConstant of ['betaConstant', 'explorationConstant']) {
            while (true) {
                if (Math.abs(incrementOfTheConstantThatWeAreChanging) < .01) {
                    break;
                }
                if (!allStats.length !== 0) {
                    localConfig[changingConstant] += incrementOfTheConstantThatWeAreChanging;
                }
                const newStats = simulateGames(numberOfGamesPerTest, gameDepth, {
                    xSAEFormulaOptions: {
                        ...localConfig
                    }
                })
                if (allStats.length !== 0 && (Math.abs(allStats[allStats.length - 1].xWins - expectedOutcome.xWins) < Math.abs(newStats.xWins - expectedOutcome.xWins) || Math.abs(allStats[allStats.length - 1].draws - expectedOutcome.draws) < Math.abs(newStats.draws - expectedOutcome.draws))) {
                    localConfig[changingConstant] -= incrementOfTheConstantThatWeAreChanging;
                    incrementOfTheConstantThatWeAreChanging = -(incrementOfTheConstantThatWeAreChanging / 2);
                }
                allStats.push(newStats);
            }
        }
    }
    for (const i of allStats) {
        console.log(i)
    }
    console.log(localConfig)
}

//main()
console.log(simulateGames(100,1))