

interface GridOfSquareProps{
    gridSize: number;
}

function GridOfSquares({gridSize}: GridOfSquareProps) {


    function generateSquares(gridSize: number){
        const squares = []; // [1,2,3,4,5,...]
        for(let i = 1; i <= gridSize * gridSize; i++){
            squares.push(i);
        }
        return squares;
    }

  return (
    <>
        <div>
            <span>Grid Size = {gridSize}</span>
            <div className="squares-container">
                {
                    generateSquares(gridSize).map((element) => {
                        return <p className="square" key={element}>{element}</p>
                    })
                }
            </div>
        </div>
    </>
  )
}

export default GridOfSquares