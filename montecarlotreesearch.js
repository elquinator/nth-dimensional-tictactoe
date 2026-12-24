import { BoardTree, evaluateMoveOnBoardTree, evaluateMovesOnBoardTree, getAvailableMoves } from "./util.js";
import { DEBUGMODE } from "./constants.js";
import { memoize } from 'micro-memoize';

const THINKINGDURATION = 100; // in seconds
const ROUNDNUM = 1500;
const EXPLORATIONPARAM = 1.6//Math.sqrt(2);
const BETACONSTANT = 1;
export const configuration = {
    //assume MC or RAVE is always true
    xSAEFormulaOptions: {
        useMC: true,
        useExploration: true,
        useRave: false,
        betaConstant: BETACONSTANT,
        thinkingDuration: THINKINGDURATION,
        roundNum: ROUNDNUM,
        explorationParam: EXPLORATIONPARAM
    },
    oSAEFormulaOptions: {
        useMC: true,
        useExploration: true,
        useRave: false,
        betaConstant: BETACONSTANT,
        thinkingDuration: THINKINGDURATION,
        roundNum: ROUNDNUM,
        explorationParam: EXPLORATIONPARAM
    },
    formulaOptions: null
}
export function configure(options) {
    //console.log(configuration, options)
    Object.assign(configuration, options)
    //console.log(configuration, options)
}

export class MonteCarloTree {
    constructor(player, possibleMoves, parent = null, move = null, depth = 0) {
        this.player = player;
        this.winCount = 0;
        this.simulationCount = 0;
        this.depth = depth; // not actually necessary to code, purely for debugging
        this.move = move;
        this.possibleMoves = possibleMoves;
        this.children = [];
        this.parent = parent;
        this.isDead = false;
        this.score = null;
        
        this.RAVEWinCount = {}; //move: ravewincount
        this.RAVESimulationCount = {}; //move: ravesimcount

        for (let possibleMove of possibleMoves) {
            this.RAVEWinCount[possibleMove] = 0;
            this.RAVESimulationCount[possibleMove] = 0;
        }
        
        //DEBUGGING ONLY, NO UTIL
        this.losses = 0;
        this.draws = 0;

        //debugging stats
        this.tidbits = {
            simDeltas: [],
            childSims: [],
            childWins: []
        };
    }
}

function calculateTidbits(node) {
    if (node.children.length === 0) {
        return;
    }
    else {
        const childSims = [];
        const childWins = [];
        for (const child of node.children) {
            childSims.push(child.simulationCount / node.simulationCount);
            childWins.push(child.winCount / node.simulationCount)
            calculateTidbits(child);
        }
        const sortedSims = childSims.sort((a, b) => b - a);
        const simDeltas = sortedSims.slice(1).map((num, i) => num - sortedSims[i])
        const sortedWins = childWins.sort((a, b) => b - a);
        const winDeltas = sortedWins.slice(1).map((num, i) => num - sortedWins[i])
        node.tidbits.simDeltas = simDeltas;
        node.tidbits.winDeltas = winDeltas;
        node.tidbits.childSims = sortedSims;
        node.tidbits.childWins = sortedWins;
        node.tidbits.averageWinDelta = winDeltas.reduce((sum, num) => sum + num, 0) / winDeltas.length;
    }
    return;
}

function STDDev(node) {
    const childCount = node.children.length;
    if (childCount === 0) {
        return 0;
    }
    const meanWins = node.children.reduce((wins, child) => wins + child.winCount, 0) / childCount;
    const winSTDDiv = Math.sqrt(node.children.reduce((diffSum, child) => diffSum + Math.pow(child.winCount - meanWins, 2), 0) / childCount);
    return winSTDDiv;
}

const beta = (MCSims, RAVESims) => {
    if (!configuration.formulaOptions.useRave && configuration.formulaOptions.useMC) {
        return 0;
    }
    else if (configuration.formulaOptions.useRave && !configuration.formulaOptions.useMC) {
        return 1;
    }
    return (MCSims === 0 || RAVESims === 0 ? .5 : (RAVESims) / (MCSims + RAVESims + (4 * Math.pow(configuration.formulaOptions.betaConstant, 2) * MCSims * RAVESims)))
}

const multiply = (a, b) => { return a === 0 || b === 0 ? 0 : a * b }

const MCScore = (winCount, simulationCount) => { return (simulationCount === 0 ? Infinity : winCount / simulationCount) }

const RAVEScore = (RAVEWinCount, RAVESimulationCount) => { return (RAVESimulationCount === 0 ? 0 : RAVEWinCount / RAVESimulationCount) }

const explorationTerm = (simulationCount, parentSimulationCount, depth) => {
    return (
        simulationCount === 0 ? Infinity : Math.pow(1, 1)
            * (configuration.formulaOptions.explorationParam
            * Math.sqrt(Math.log(parentSimulationCount) / simulationCount)))
}

const scoreMCRAVEUCB = (winCount, simulationCount, parentSimulationCount, RAVEWinCount, RAVESimulationCount, depth, STDDev) => {
    //console.log([MCScore(winCount, simulationCount), RAVEScore(RAVEWinCount,RAVESimulationCount), explorationTerm(simulationCount, parentSimulationCount), beta(simulationCount, RAVESimulationCount)])
    return (
        multiply(1 - beta(simulationCount, RAVESimulationCount), MCScore(winCount, simulationCount))
        + multiply(beta(simulationCount, RAVESimulationCount), RAVEScore(RAVEWinCount, RAVESimulationCount))
        + configuration.formulaOptions.useExploration * explorationTerm(simulationCount, parentSimulationCount, 1)) //(simulationCount === 0 ? 0 : Math.sqrt(Math.log(STDDev + 1)) / simulationCount)
}

const memoScore = memoize(scoreMCRAVEUCB);

const scoreMCUCB = (winCount, simulationCount, parentSimulationCount, depth) => {
    return (
        MCScore(winCount, simulationCount)
        + explorationTerm(simulationCount, parentSimulationCount, depth)
    ) //depth % 2 === 0 ? simulationCount - winCount :
}

const scoreMC = (winCount, simulationCount) => {
    return MCScore(winCount, simulationCount)
}

function leafWalk(node, board) {
    if (node.children.length === 0 || node.possibleMoves.length !== 0) {
        return node
    }
    else {
        //allow player based formula options
        const nodeScores = node.children.map((child) => {const thing = (child.simulationCount === 0 ? Infinity : scoreMCRAVEUCB(child.winCount, child.simulationCount, node.simulationCount, node.RAVEWinCount[child.move] ?? 0, node.RAVESimulationCount[child.move] ?? 0)); child.score = thing; return thing})
        //const nodeScores = node.children.map((child) => {
        //    if (!child.score) {
        //        child.score =
        //            scoreMCRAVEUCB(
        //                child.winCount,
        //                child.simulationCount,
        //                node.simulationCount,
        //                node.RAVEWinCount[child.move] ?? 0,
        //                node.RAVESimulationCount[child.move] ?? 0,
        //                child.depth,
        //                child.draws
        //            );
        //    }
        //    return child.score;
        //})
        let max = nodeScores[0];
        let indexOfMax = 0;
        for (let i = 1; i < nodeScores.length; i++) {
            if (nodeScores[i] > max) {
                indexOfMax = i;
                max = nodeScores[i];
            }
        }
        // make equal max scores random???? maybe???/
        const chosenNode = node.children[indexOfMax];
        //POTENTIAL FOR OPTIMIZATION:
        //server query to true unless 1 move away from reaching leaf
        evaluateMoveOnBoardTree(chosenNode.player, chosenNode.move, board);
        return leafWalk(chosenNode, board);
    }
}

function selectAndExpand(rootNode, rootBoard) {
    const leaf = leafWalk(rootNode, rootBoard);
    if (leaf.isDead) {
        return leaf;
    }
    const nextPlayer = leaf.player === 'O' ? 'X' : 'O';
    const possibleMoves = leaf.possibleMoves;
    // if node reached where game ends
    if (possibleMoves.length === 0 || rootBoard.wonBy !== '') {
        return leaf;
    }
    const chosenMoveIndex = Math.floor(possibleMoves.length * Math.random());
    const chosenMove = possibleMoves.splice(chosenMoveIndex, 1)[0];
    evaluateMoveOnBoardTree(nextPlayer, chosenMove, rootBoard);
    const newNode = new MonteCarloTree(nextPlayer, getAvailableMoves(rootBoard), leaf, chosenMove, leaf.depth + 1);
    leaf.children.push(newNode);
    return newNode;
}

const _LASTSIMULATE = [];

function simulate(currentPlayer, board, botToken, botMoveList = [], playerMoveList = []) {
    if (board.wonBy !== '') {
        return [board.wonBy, botMoveList, playerMoveList]
    }
    else {
        const possibleMoves = getAvailableMoves(board);
        // if draw happens
        if (possibleMoves.length === 0) {
            return ['-', botMoveList, playerMoveList];
        }
        const chosenMove = possibleMoves[Math.floor(possibleMoves.length * Math.random())];
        _LASTSIMULATE.push(chosenMove)
        evaluateMoveOnBoardTree(currentPlayer, chosenMove, board);
        if (currentPlayer === botToken) {
            botMoveList.push(chosenMove);
        }
        else {
            playerMoveList.push(chosenMove)
        }
        return simulate(currentPlayer === 'X' ? 'O' : 'X', board, botToken, botMoveList, playerMoveList);
    }
}

function backpropagate(leafNode, winIncrement, simulatedWinner, botRAVEMoveList, playerRAVEMoveList, botToken) {
    const moveListToCheck = leafNode.player === botToken ? botRAVEMoveList : playerRAVEMoveList//.slice(0, botRAVEMoveList.length-1)
    //MC
    leafNode.winCount += winIncrement;
    leafNode.simulationCount += 1;
    leafNode.score = null;

    //RAVE
    if (false) {
        const possibleMoves = Object.keys(leafNode.RAVEWinCount);
        const sortedPossibleMoves = possibleMoves.toSorted();
        const sortedMoveListToCheck = moveListToCheck.toSorted();
        let possibleMovesIndex = 0;
        let moveListToCheckIndex = 0;
        while (true) {
            if (possibleMovesIndex > (possibleMoves.length - 1) || moveListToCheckIndex > (moveListToCheck.length - 1)) {
                break;
            }
            if (sortedPossibleMoves[possibleMovesIndex] < sortedMoveListToCheck[moveListToCheckIndex]) {
                possibleMovesIndex++;
            }
            else if (sortedPossibleMoves[possibleMovesIndex] > sortedMoveListToCheck[moveListToCheckIndex]) {
                moveListToCheckIndex++;
            }
            else {
                leafNode.RAVEWinCount[sortedPossibleMoves[possibleMovesIndex]] += winIncrement;
                leafNode.RAVESimulationCount[sortedPossibleMoves[possibleMovesIndex]]++;
                possibleMovesIndex++;
                moveListToCheckIndex++;
            }
        }
    }
    else if (true) {
        for (let possibleMove of Object.keys(leafNode.RAVEWinCount)) {
            if (moveListToCheck.some(move => move.join(',') === possibleMove)) {
                leafNode.RAVEWinCount[possibleMove] += winIncrement;
                leafNode.RAVESimulationCount[possibleMove]++;
            }
        }
    }

    //FOR DEBUGGING, NO UTILITY:
    if (winIncrement === 0) {
        //loss
        leafNode.losses++;
    }
    else if (winIncrement === .5) {
        //draw
        leafNode.draws++;
    }

    if (leafNode.parent === null) {
        return
    }
    else {
        if (leafNode.player === botToken) {
            botRAVEMoveList.push(leafNode.move);
        }
        else {
            playerRAVEMoveList.push(leafNode.move);
        }
        backpropagate(leafNode.parent, winIncrement === 0.5 ? 0.5 : leafNode.player === simulatedWinner ? 0 : 1, simulatedWinner, botRAVEMoveList, playerRAVEMoveList, botToken)
    }
}

function executeRound(rootNode, board, moveList) {
    const rootBoard = new BoardTree(null, board.depth, 0, 0);
    evaluateMovesOnBoardTree([], moveList, rootBoard)
    const leaf = selectAndExpand(rootNode, rootBoard);
    if (!leaf.isDead && (rootBoard.wonBy !== '' || getAvailableMoves(rootBoard).length === 0)) {
        leaf.isDead = true;
    }
    let [simulatedWinner, botRAVEMoveList, playerRAVEMoveList] = leaf.isDead ? rootBoard.wonBy === "" ? ['-', [], []] : [rootBoard.wonBy, [], []] : simulate(leaf.player, rootBoard, rootNode.player);
    backpropagate(leaf, simulatedWinner === '-' ? 0.5 : leaf.player === simulatedWinner ? 1 : 0, simulatedWinner, botRAVEMoveList, playerRAVEMoveList, rootNode.player)
    _LASTSIMULATE.length = 0
}

export function simulateRounds(board, currentPlayer, moveList, rootNode = null) {
    if (!rootNode) {
        rootNode = new MonteCarloTree(currentPlayer === 'X' ? 'O' : 'X', getAvailableMoves(board));
    }
    const startTime = Date.now()
    let roundNum = 0;
    while (true) {
        if (Math.floor(Date.now()) - Math.floor(startTime) > 1000 * configuration.formulaOptions.thinkingDuration ||  rootNode.simulationCount > configuration.formulaOptions.roundNum) { 
            break;
        }
        if (true && roundNum % 1000 === 0) {
            //console.log("round: " + roundNum);
        }
        roundNum++;
        executeRound(rootNode, board, moveList);
    }
    const timeTaken = Date.now() - startTime;
    const scores = {};
    //sctructure is {%move : {wins: #, loss: #, draws: #}}
    const moveWL = {}
    rootNode.children.map((childNode) => { moveWL[childNode.move] = { WLD: (childNode.draws) / (childNode.simulationCount), wins: childNode.winCount, sims: childNode.simulationCount, RAVEWins: rootNode.RAVEWinCount[childNode.move], RAVESims: rootNode.RAVESimulationCount[childNode.move], losses: childNode.losses, draws: childNode.draws}})
    rootNode.children.map((childNode) => { scores[childNode.move] = childNode.simulationCount });
    calculateTidbits(rootNode);
    return { moveScores: scores, moveWL: moveWL, timeTaken: timeTaken };
}

export function getNextMove(board, currentPlayer, moveList, rootNode = null) {
    configuration.formulaOptions = currentPlayer === "X" ? configuration.xSAEFormulaOptions : configuration.oSAEFormulaOptions;
    const {moveScores, moveWL, timeTaken} = simulateRounds(board, currentPlayer, moveList, rootNode)
    if (Object.keys(moveScores).length === 0) {
        return [];
    }
    const sortedScores = Object.entries(moveScores).sort((a, b) => b[1] - a[1]) //scores sorted descendingly in array format
    return [sortedScores, moveWL, timeTaken]

    //return Object.keys(moveScores).reduce((a, b) => moveScores[a] > moveScores[b] ? a : b, []); //returns move corresponding to highest score
}

