console.log('1')

const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")

const statusConfig = {
    IDLE: 0, //空闲
    DRAG_START: 1,
    DRAGGING: 2,
    MOVE_START: 3,
    MOVING: 4
}

const canvasInfo = {
    status: statusConfig.IDLE,
    dragTarget: null,    //拖拽对象
    lastEvtPos: { x: null, y: null },
    offsetEvtPos: { x: null, y: null },  //开始拖拽时的坐标
    offset: { x: 0, y: 0 },    //偏移
    scale: 1,    //放缩
    scaleStep: 0.1,  //每次滚轮放缩产生的偏移量
    maxScale: 2,
    minScale: 0.5,
}

//存储画布中的圆的信息
const circles = []

const drawCircle = (ctx, cx, cy, r) => {
    ctx.save()
    ctx.beginPath()

    ctx.strokeStyle = "blue"
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()

    ctx.closePath()
    ctx.restore()
}

//画圆
drawCircle(ctx, 100, 100, 20)
circles.push({
    x: 100, y: 100, r: 20
})
drawCircle(ctx, 200, 200, 10)
circles.push({
    x: 200, y: 200, r: 10
})

//获取当前鼠标位置
const getCanvasPosition = (e, offset = { x: 0, y: 0 }, scale = 1) => {
    return {
        x: (e.offsetX - offset.x) / scale,
        y: (e.offsetY - offset.y) / scale
    }
}

//两点之间距离
const getDistance = (p1, p2) => {
    return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2)
}

//是否在圆内
const ifInCircle = (pos) => {
    for (i = 0; i < circles.length; i++) {
        if (getDistance(pos, circles[i]) < circles[i].r) {
            return circles[i]
        }
    }
    return false
}

//禁止右键弹出框
canvas.oncontextmenu = function () {
    return false
}
//鼠标按下
canvas.addEventListener('mousedown', e => {
    const canvaPosition = getCanvasPosition(e, canvasInfo.offset, canvasInfo.scale)
    const circleRef = ifInCircle(canvaPosition)
    if (e.button === 0) {   //左键
        if (circleRef) {
            canvasInfo.dragTarget = circleRef
            canvasInfo.status = statusConfig.DRAG_START
            canvasInfo.lastEvtPos = canvaPosition
        }
    } else if (e.button === 2) { //右键
        if (!circleRef) {
            canvasInfo.status = statusConfig.MOVE_START
            canvasInfo.lastEvtPos = canvaPosition
        }
    }
})

canvas.addEventListener('mousemove', e => {
    const canvaPosition = getCanvasPosition(e, canvasInfo.offset, canvasInfo.scale)
    if (ifInCircle(canvaPosition)) {
        canvas.style.cursor = 'grab'
    } else {
        canvas.style.cursor = ''
    }
    if (canvasInfo.status === statusConfig.DRAG_START && getDistance(canvaPosition, canvasInfo.lastEvtPos) > 5) {
        canvasInfo.status = statusConfig.DRAGGING
        canvasInfo.offsetEvtPos = canvaPosition
    } else if (canvasInfo.status === statusConfig.DRAGGING) {
        const { dragTarget } = canvasInfo   //拖拽的目标
        canvas.style.cursor = 'grabbing'
        dragTarget.x += (canvaPosition.x - canvasInfo.offsetEvtPos.x)
        dragTarget.y += (canvaPosition.y - canvasInfo.offsetEvtPos.y)
        //重新绘制
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.height)
        circles.forEach(c => drawCircle(ctx, c.x, c.y, c.r))
        canvasInfo.offsetEvtPos = canvaPosition
    } else if (canvasInfo.status === statusConfig.MOVE_START && getDistance(canvaPosition, canvasInfo.lastEvtPos) > 5) {
        canvasInfo.status = statusConfig.MOVING
        canvasInfo.offsetEvtPos = canvaPosition
    } else if (canvasInfo.status === statusConfig.MOVING) {
        canvasInfo.offset.x += (canvaPosition.x - canvasInfo.offsetEvtPos.x)
        canvasInfo.offset.y += (canvaPosition.y - canvasInfo.offsetEvtPos.y)
        //重新绘制
        ctx.setTransform(canvasInfo.scale, 0, 0, canvasInfo.scale, canvasInfo.offset.x, canvasInfo.offset.y)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        circles.forEach(c => drawCircle(ctx, c.x, c.y, c.r))
        canvasInfo.offsetEvtPos = canvaPosition
    }
})

canvas.addEventListener('mouseup', e => {
    if (canvasInfo.status === statusConfig.DRAGGING || canvasInfo.status === statusConfig.MOVING) {
        canvasInfo.status = statusConfig.IDLE
    }
})

//鼠标滚动
canvas.addEventListener('wheel', e => {
    e.preventDefault()
    const canvaPosition = getCanvasPosition(e, canvasInfo.offset, canvasInfo.scale)
    //
    const { scaleStep } = canvasInfo
    const deltaX = canvaPosition.x / canvasInfo.scale * scaleStep
    const deltaY = canvaPosition.y / canvasInfo.scale * scaleStep

    if (e.wheelDelta > 0 && canvasInfo.scale < canvasInfo.maxScale) { //上滑
        canvasInfo.offset.x -= deltaX //放大相当于画布往左边移动
        canvasInfo.offset.y -= deltaY //上
        canvasInfo.scale += scaleStep
    } else if (e.wheelDelta < 0 && canvasInfo.scale > canvasInfo.minScale) {
        canvasInfo.offset.x += deltaX
        canvasInfo.offset.y += deltaY
        canvasInfo.scale -= scaleStep
    }
    ctx.setTransform(canvasInfo.scale, 0, 0, canvasInfo.scale, canvasInfo.offset.x, canvasInfo.offset.y)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    circles.forEach(c => drawCircle(ctx, c.x, c.y, c.r))
})