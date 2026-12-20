import { BoardTree } from "./util.js";
import { getNextMove, configuration, configure } from "./montecarlotreesearch.js";

const D2BOARD = {
    depth : 2,
    row : 0, 
    column : 0,
    wonBy : '',
    isActive : true,
    children :[
        [
            {
            depth : 1,
            row : 0, 
            column : 0,
            wonBy : '',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : 'X',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : 'X',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : 'X',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : 'X',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            },
            {
            depth : 1,
            row : 0, 
            column : 1,
            wonBy : '',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            },
            {
            depth : 1,
            row : 0, 
            column : 2,
            wonBy : 'O',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            }
        ],
        [
            {
            depth : 1,
            row : 1, 
            column : 0,
            wonBy : '',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            },
            {
            depth : 1,
            row : 1, 
            column : 1,
            wonBy : '',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            },
            {
            depth : 1,
            row : 1, 
            column : 2,
            wonBy : '',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            }
        ],
        [
            {
            depth : 1,
            row : 2, 
            column : 0,
            wonBy : '',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            },
            {
            depth : 1,
            row : 2, 
            column : 1,
            wonBy : '',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            },
            {
            depth : 1,
            row : 2, 
            column : 2,
            wonBy : 'O',
            isActive : true,
            children :[
                [
                    {
                        depth : 0,
                        row : 0, 
                        column : 0,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 1,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 0, 
                        column : 2,
                        wonBy : 'O',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 1, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 1, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ],
                [
                    {
                        depth : 0,
                        row : 2, 
                        column : 0,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 1,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    },
                    {
                        depth : 0,
                        row : 2, 
                        column : 2,
                        wonBy : '',
                        isActive : true,
                        children : 0
                    }
                ]
            ]
            }
        ]
    ]
}
const D1BOARD = {
    depth: 1,
    row: 0,
    column: 0,
    wonBy: '',
    isActive: true,
    children: [
        [
            {
                depth : 0,
                row : 0, 
                column : 0,
                wonBy : 'X',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 0, 
                column : 1,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 0, 
                column : 2,
                wonBy : '',
                isActive : true,
                children : 0
            }
        ],
        [
            {
                depth : 0,
                row : 1, 
                column : 0,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 1, 
                column : 1,
                wonBy : 'O',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 1, 
                column : 2,
                wonBy : '',
                isActive : true,
                children : 0
            }
        ],
        [
            {
                depth : 0,
                row : 2, 
                column : 0,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 2, 
                column : 1,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 2, 
                column : 2,
                wonBy : 'X',
                isActive : true,
                children : 0
            }
        ]
    ]
}

const D1BOARDBLANK = {
    depth: 1,
    row: 0,
    column: 0,
    wonBy: '',
    isActive: true,
    children: [
        [
            {
                depth : 0,
                row : 0, 
                column : 0,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 0, 
                column : 1,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 0, 
                column : 2,
                wonBy : '',
                isActive : true,
                children : 0
            }
        ],
        [
            {
                depth : 0,
                row : 1, 
                column : 0,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 1, 
                column : 1,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 1, 
                column : 2,
                wonBy : '',
                isActive : true,
                children : 0
            }
        ],
        [
            {
                depth : 0,
                row : 2, 
                column : 0,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 2, 
                column : 1,
                wonBy : '',
                isActive : true,
                children : 0
            },
            {
                depth : 0,
                row : 2, 
                column : 2,
                wonBy : '',
                isActive : true,
                children : 0
            }
        ]
    ]
}

function objectToBoard(boardObj, parentBoard = null) {
    const boardTree = new BoardTree(null, boardObj.depth, 0, 0);
    Object.assign(boardTree, boardObj)
    if (boardObj.wonBy !== '') {
        boardTree.isActive = false;
    }
    boardTree.children = [];
    boardTree.parent = parentBoard;
    for (let row = 0; row < 3; row++) {
        boardTree.children[row] = [];
        for (let column = 0; column < 3; column++) {
            if (boardObj.depth > 1) {
                boardTree.children[row][column] = objectToBoard(boardObj.children[row][column], boardTree);
            }
            else {
                const leafTree = new BoardTree(parentBoard, 0, row, column);
                boardTree.children[row][column] = leafTree;
                leafTree.parent = boardTree;
                boardTree.children[row][column].wonBy = boardObj.children[row][column].wonBy;
                if (boardObj.children[row][column].wonBy !== '') {
                    leafTree.isActive = false;
                }
                if (!boardTree.isActive) {
                    leafTree.isActive = false;
                }
            }
        }
    }
    return boardTree
}

function main() {
    //console.log(D1BOARD)
    //console.log(objectToBoard(D1BOARD))
    //console.log(scorePossibleWins(D2BOARD))
    const recommendedMoveList = []; 
    const moveWLs = [];
    for (let i = 0; i < 10; i++) {
        configure({...configuration, oSAEFormulaOptions: {...configuration.oSAEFormulaOptions, useRave: false, roundNum: 10000}})
        const [recommendedMove,moveWL] = getNextMove(objectToBoard(D1BOARD), 'O', [[0,0],[1,1],[2,2]])
        recommendedMoveList.push(recommendedMove)
        moveWLs.push(moveWL)
        //console.log(recommendedMove)
    }
    console.log(recommendedMoveList);
} 

main()