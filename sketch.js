const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const width = canvas.width
const height = canvas.height
const INTERPOLATION = 10
let currentFrame = 0
let subFrame = 0
let landmarks

const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [0, 17], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20]
]

function drawLine(beginning, end) {
    ctx.strokeStyle = "red"
    ctx.beginPath()
    ctx.moveTo(beginning.x * width, beginning.y * height)
    ctx.lineTo(end.x * width, end.y * height)
    ctx.stroke()
}

function drawDot(x, y, z) {
    const dotRadius = 5
    // Multiply normalized values by canvas h/w
    let newX = x * width
    let newY = y * height
    let newZ = z * 0 // TODO: make z relevant ? 
    
    ctx.beginPath()
    ctx.arc(newX, newY, dotRadius, 0, Math.PI * 2)
    ctx.fillStyle = "white"
    ctx.fill()
}

async function loadLandmarks() {
    const response = await fetch("output0.json")
    const landmarks = await response.json()

    return landmarks
}

function animate() {
    // Draw

    // Background first
    ctx.fillStyle = "black"
    ctx.fillRect(10, 10, 500, 500)

    const lerpPositions = []
    // Dots
    for (let i = 0; i < 21; i++) {
        let start = landmarks[currentFrame][i]
        let end = landmarks[currentFrame + 1][i]
        let x = start.x + (end.x - start.x) * subFrame
        let y = start.y + (end.y - start.y) * subFrame
        lerpPositions.push({x, y})
        drawDot(x, y, 0)
    }
    // for (const landmark of landmarks[currentFrame]) {
    //     drawDot(landmark.x, landmark.y, landmark.z)
    // }
    
    // Lines
    for (const connection of connections) {
        const pointA = lerpPositions[connection[0]]
        const pointB = lerpPositions[connection[1]]
        drawLine(pointA, pointB)
    }
    
    subFrame += 1/INTERPOLATION

    if (subFrame >= 1) {
        subFrame = 0
        currentFrame++
    }

    if (currentFrame >= landmarks.length - 1) {
        currentFrame = 0
    }

    requestAnimationFrame(animate)
}

async function main() {
    landmarks = await loadLandmarks()
    animate()
    console.log(landmarks.length)
}

main()
