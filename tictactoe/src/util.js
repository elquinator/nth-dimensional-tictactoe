export class BoardTree {
    constructor(parent,depth,row,column) {
        this.parent=parent
        this.depth=depth
        this.row=row
        this.column=column
        this.children=0
        this.wonBy=''
        this.isActive = true
        if (depth　=== 0) {
          return 0
        }
        this.children=[]
        for (let child1=0;child1<3;child1++) {
          let temp=[]
          for (let child2=0;child2<3;child2++) {
            temp.push(new BoardTree(this,depth-1,child1,child2))
          }
          this.children.push(temp)
        }
    }
    getFullRoute(move) {
        let route=move
        let current=this
        while (current.parent!=null) {
          route=[current.row,current.column].concat(route)
          current=current.parent
        }
        return route
    }
  adjustActiveStatus(shiftedRoute) {
    // this only adjusts boards of depth 1 and above so checking whether move is valid requires check of treeNode.wonBy aswell
    //  target board is board to go to in reference to the rules of ultimate tictactoe
    const targetBoard = this.parent === null ? null : this.parent.children[shiftedRoute[shiftedRoute.length - (this.depth * 2)]][shiftedRoute[shiftedRoute.length - (this.depth * 2) + 1]];
    // if i am a taken board, i am not active | this has been decided to have the most priority of the checks
    if (this.wonBy !== '') {
      this.isActive=false
    }
    // if i am the top layer board, i am active
    else if (this.parent == null) {
      this.isActive = true;
    }
    // if my parent is not active, i cannot be active
    else if (this.parent.isActive === false) {
      this.isActive = false;
    }
    // if target board is already won or fully taken, allow any board on same layer to be active except the one that is fully taken or won
    else if (targetBoard.wonBy!=='' || (targetBoard.children.every((row) => {return row.every((board) => {return board.wonBy !== ''})}) && !(this.children.every((row) => {return row.every((board) => {return board.wonBy !== ''})})))) {
      this.isActive=true
    }
    // if i am the board that should be active by rules of the game, i am active
    else if (this.row === shiftedRoute[shiftedRoute.length-(this.depth*2)] && this.column === shiftedRoute[shiftedRoute.length-(this.depth*2)+1]) {
      this.isActive=true
    }
    // if none of these cases are true, i am not active
    else {
      this.isActive=false
    }
  }
  setActiveStatus(shiftedRoute) {
    this.adjustActiveStatus(shiftedRoute)
    if (this.depth>1) {
      this.children.map((row) =>
          row.map((board) =>
              board.setActiveStatus(shiftedRoute)
          )
      )
    }
  }
}

export function checkWin(toCheck) {
  const winconditions = [[[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]], [[0, 2], [1, 1], [2, 0]], [[0, 0], [1, 1], [2, 2]]]
  for (let i=0; i<winconditions.length; i++) {
    if (
        toCheck.children[winconditions[i][0][0]][winconditions[i][0][1]].wonBy === toCheck.children[winconditions[i][1][0]][winconditions[i][1][1]].wonBy
        &&
        toCheck.children[winconditions[i][1][0]][winconditions[i][1][1]].wonBy === toCheck.children[winconditions[i][2][0]][winconditions[i][2][1]].wonBy
        &&
        toCheck.children[winconditions[i][0][0]][winconditions[i][0][1]].wonBy !== "") {
      return true;
    }
  }
  return false;
}

export const getTreeNodeForCoords = (boardTreeRoot, coordinates) => {
    if (coordinates.length>0) {
        return getTreeNodeForCoords(boardTreeRoot.children[coordinates[0]][coordinates[1]], coordinates.slice(2));
    } else {
        return boardTreeRoot;
    }
};

export function calculateShift(previousMove) {
  const route=previousMove[0].getFullRoute([previousMove[1],previousMove[2]]);
  const winDepth=previousMove[3];
  const length=route.length;
  const pre=route.splice(0,length-2*(winDepth+2));
  const suf=route.splice(2);
  return pre.concat(suf);
}

export const evaluateMoveOnBoardTree = (playerCurrent, currentMove, boardTree, serverQuery = false) => {
  const treeNode = getTreeNodeForCoords(boardTree, currentMove.slice(0, currentMove.length - 2));
  let currentBoard = treeNode;
  let winDepth = 0;
  let coords = [];
  console.log(currentBoard);
  currentBoard.children[currentMove[currentMove.length - 2]][currentMove[currentMove.length - 1]].wonBy = playerCurrent;
  while (checkWin(currentBoard)) {
    coords = [currentBoard.row, currentBoard.column];
    if (currentBoard.parent == null) {
      boardTree.wonBy = playerCurrent;
      //alert(`${playerCurrent} won the game!`);
      break;
    }
    currentBoard = currentBoard.parent;
    //this line has changed according to "new standards":
    currentBoard.children[coords[0]][coords[1]].wonBy = playerCurrent;
    winDepth++;
  }
  getTreeNodeForCoords(boardTree, currentMove).wonBy = playerCurrent;
  if (!serverQuery) {
    boardTree.setActiveStatus(calculateShift([treeNode, currentMove[currentMove.length - 2], currentMove[currentMove.length - 1], winDepth]));
  }
  return boardTree
}

export const evaluateMovesOnBoardTree = (localMoveList, moveList, boardTree, serverQuery = false) => {
  for (let moveIndex = localMoveList.length; moveIndex < moveList.length; moveIndex++) {
    const playerCurrent = (moveIndex % 2 === 0) ? 'X' : 'O';
    evaluateMoveOnBoardTree(playerCurrent, moveList[moveIndex], boardTree, serverQuery = false)
  }
  return boardTree;
}

export function getAvailableMoves(board, moves = []) {
    if (board.depth === 0 && board.wonBy === '') {
        moves.push(board.parent.getFullRoute([board.row, board.column]))
    }
    else {
        for (let row in board.children) {
            for (let column in board.children[row]) {
                if (board.children[row][column].isActive) {
                    getAvailableMoves(board.children[row][column], moves)
                }
            }
        }
    }
    return moves;
}
