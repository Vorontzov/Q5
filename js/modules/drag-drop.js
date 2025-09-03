// Drag and Drop Module

// Drag and drop state management
const dragState = {
    isDragging: false,
    draggedElement: null,
    draggedIndex: null,
    placeholder: null,
    currentDropIndex: null,
    offsetX: 0,
    offsetY: 0,
    startX: 0,
    startY: 0,
    containerRect: null,
    isAnimatingPlaceholder: false,
    pendingDropIndex: null,
    lastTargetRow: null
};

// Constants
const DRAG_THRESHOLD = 5;
const ROW_CHANGE_THRESHOLD = 30;
const ANIMATION_DURATION = 350;
const HOVER_DELAY = 300;
const ROW_TOLERANCE = 10;

// Hover dropzone state
const hoverState = {
    dropzone: null,
    timeout: null,
    activeDropzones: new Map()
};

// Event handler references for cleanup
const eventHandlers = {
    mousemove: null,
    mouseup: null,
    containerMouseMove: null,
    containerMouseLeave: null
};

// Optimize animation by batching DOM reads/writes
function animateLayoutChange(container, callback) {
    const firstPositions = new Map();
    const elements = container.querySelectorAll('.chord-tag:not(.dragging), .hover-dropzone, .placeholder');
    
    elements.forEach(el => {
        const rect = el.getBoundingClientRect();
        firstPositions.set(el, rect);
    });
    
    callback();
    
    requestAnimationFrame(() => {
        elements.forEach(el => {
            if (!el.parentNode) return;
            
            const firstPos = firstPositions.get(el);
            const lastPos = el.getBoundingClientRect();
            
            const deltaX = firstPos.left - lastPos.left;
            const deltaY = firstPos.top - lastPos.top;
            
            if (deltaX !== 0 || deltaY !== 0) {
                el.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
                el.style.transition = 'none';
                
                void el.offsetHeight;
                
                el.style.transform = '';
                el.style.transition = `transform ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`;
            }
        });
        
        setTimeout(() => {
            elements.forEach(el => {
                if (el.parentNode && !el.classList.contains('dragging')) {
                    el.style.transition = '';
                }
            });
        }, ANIMATION_DURATION);
    });
}

function cleanupEventListeners() {
    const container = document.getElementById('chordSequence');
    
    if (eventHandlers.containerMouseMove) {
        container.removeEventListener('mousemove', eventHandlers.containerMouseMove);
        eventHandlers.containerMouseMove = null;
    }
    
    if (eventHandlers.containerMouseLeave) {
        container.removeEventListener('mouseleave', eventHandlers.containerMouseLeave);
        eventHandlers.containerMouseLeave = null;
    }
}

function handleDropzoneClick(e, dropzone, index) {
    e.stopPropagation();
    
    if (dropzone.classList.contains('active')) {
        hoverState.activeDropzones.delete(index);
        window.activeInsertionPoint = null;
        
        dropzone.classList.remove('active');
        dropzone.classList.add('removing');
        
        const container = document.getElementById('chordSequence');
        setTimeout(() => {
            animateLayoutChange(container, () => {
                dropzone.remove();
            });
        }, 300);
    } else {
        dropzone.classList.add('active');
        hoverState.activeDropzones.set(index, dropzone);
        window.activeInsertionPoint = index;
        hoverState.dropzone = null;
    }
}

function handleRemoveChord(e, tag, index) {
    const container = document.getElementById('chordSequence');
    
    const allTags = container.querySelectorAll('.chord-tag');
    const beforePositions = new Map();
    allTags.forEach(t => {
        if (t !== tag) {
            const rect = t.getBoundingClientRect();
            beforePositions.set(t.dataset.index, rect);
        }
    });
    
    tag.style.transform = 'scale(0)';
    tag.style.opacity = '0';
    tag.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 1, 1), opacity 0.3s cubic-bezier(0.4, 0, 1, 1)';
    
    setTimeout(() => {
        window.chordSequence.splice(index, 1);
        
        const newActiveDropzones = new Map();
        hoverState.activeDropzones.forEach((element, idx) => {
            if (idx > index) {
                newActiveDropzones.set(idx - 1, element);
            } else if (idx < index) {
                newActiveDropzones.set(idx, element);
            }
        });
        hoverState.activeDropzones = newActiveDropzones;
        
        if (window.activeInsertionPoint !== null && window.activeInsertionPoint > index) {
            window.activeInsertionPoint--;
        }
        
        window.updateSequenceDisplay();
    }, 300);
}

function handleContainerMouseMove(e) {
    if (dragState.isDragging) return;

    const container = document.getElementById('chordSequence');
    const allElements = [...container.querySelectorAll('.chord-tag')];
    
    if (e.target.classList.contains('hover-dropzone')) {
        return;
    }
    
    if (hoverState.timeout) {
        clearTimeout(hoverState.timeout);
        hoverState.timeout = null;
    }

    const mouseX = e.clientX;
    const mouseY = e.clientY;
    let foundGap = false;

    const rows = [];
    let currentRow = [];
    let currentRowY = null;
    
    allElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const elementY = rect.top;
        
        if (currentRowY === null || Math.abs(elementY - currentRowY) < ROW_TOLERANCE) {
            currentRow.push(element);
            if (currentRowY === null) currentRowY = elementY;
        } else {
            if (currentRow.length > 0) {
                rows.push({elements: currentRow, y: currentRowY});
            }
            currentRow = [element];
            currentRowY = elementY;
        }
    });
    if (currentRow.length > 0) {
        rows.push({elements: currentRow, y: currentRowY});
    }

    for (let i = 0; i <= allElements.length; i++) {
        if (hoverState.activeDropzones.has(i)) continue;
        
        let leftEdge, rightEdge, topEdge, bottomEdge;
        
        if (i === 0) {
            const firstRect = allElements[0]?.getBoundingClientRect();
            if (!firstRect) continue;
            leftEdge = firstRect.left - 20;
            rightEdge = firstRect.left;
            topEdge = firstRect.top;
            bottomEdge = firstRect.bottom;
        } else if (i === allElements.length) {
            const lastRect = allElements[allElements.length - 1]?.getBoundingClientRect();
            if (!lastRect) continue;
            leftEdge = lastRect.right;
            rightEdge = lastRect.right + 20;
            topEdge = lastRect.top;
            bottomEdge = lastRect.bottom;
        } else {
            const prevRect = allElements[i - 1].getBoundingClientRect();
            const nextRect = allElements[i].getBoundingClientRect();
            
            if (Math.abs(prevRect.top - nextRect.top) > ROW_TOLERANCE) {
                const endOfRowRect = prevRect;
                const startOfRowRect = nextRect;
                
                if (mouseX >= endOfRowRect.right && 
                    mouseX <= endOfRowRect.right + 30 &&
                    mouseY >= endOfRowRect.top && 
                    mouseY <= endOfRowRect.bottom) {
                    leftEdge = endOfRowRect.right;
                    rightEdge = endOfRowRect.right + 30;
                    topEdge = endOfRowRect.top;
                    bottomEdge = endOfRowRect.bottom;
                }
                else if (mouseX >= startOfRowRect.left - 30 && 
                         mouseX <= startOfRowRect.left &&
                         mouseY >= startOfRowRect.top && 
                         mouseY <= startOfRowRect.bottom) {
                    leftEdge = startOfRowRect.left - 30;
                    rightEdge = startOfRowRect.left;
                    topEdge = startOfRowRect.top;
                    bottomEdge = startOfRowRect.bottom;
                } else {
                    continue;
                }
            } else {
                leftEdge = prevRect.right;
                rightEdge = nextRect.left;
                topEdge = Math.min(prevRect.top, nextRect.top);
                bottomEdge = Math.max(prevRect.bottom, nextRect.bottom);
            }
        }

        if (mouseX >= leftEdge && mouseX <= rightEdge && 
            mouseY >= topEdge && mouseY <= bottomEdge) {
            foundGap = true;
            const dropIndex = i;
            
            if (!hoverState.dropzone || hoverState.dropzone.dataset.dropIndex != dropIndex) {
                hoverState.timeout = setTimeout(() => {
                    showHoverDropzone(dropIndex, (leftEdge + rightEdge) / 2, (topEdge + bottomEdge) / 2);
                }, HOVER_DELAY);
            }
            break;
        }
    }

    if (!foundGap) {
        hideHoverDropzone();
    }
}

function handleContainerMouseLeave(e) {
    if (hoverState.timeout) {
        clearTimeout(hoverState.timeout);
        hoverState.timeout = null;
    }
    hideHoverDropzone();
}

function showHoverDropzone(index, x, y) {
    if (hoverState.activeDropzones.has(index)) return;

    hideHoverDropzone();
    
    const container = document.getElementById('chordSequence');
    const allElements = [...container.querySelectorAll('.chord-tag')];
    
    hoverState.dropzone = document.createElement('div');
    hoverState.dropzone.className = 'hover-dropzone';
    hoverState.dropzone.dataset.dropIndex = index;
    
    animateLayoutChange(container, () => {
        if (index === 0) {
            container.insertBefore(hoverState.dropzone, container.firstChild);
        } else if (index >= allElements.length) {
            container.appendChild(hoverState.dropzone);
        } else {
            container.insertBefore(hoverState.dropzone, allElements[index]);
        }
        
        setTimeout(() => {
            if (hoverState.dropzone) {
                hoverState.dropzone.classList.add('visible');
            }
        }, 10);
    });
    
    hoverState.dropzone.addEventListener('click', function(e) {
        handleDropzoneClick(e, this, index);
    });
}

function hideHoverDropzone() {
    if (hoverState.dropzone && !hoverState.dropzone.classList.contains('active')) {
        const container = document.getElementById('chordSequence');
        const dropzoneToRemove = hoverState.dropzone;
        
        dropzoneToRemove.classList.add('removing');
        
        hoverState.dropzone = null;
        
        setTimeout(() => {
            if (dropzoneToRemove && dropzoneToRemove.classList.contains('removing')) {
                animateLayoutChange(container, () => {
                    dropzoneToRemove.remove();
                });
            }
        }, 300);
    }
}

function handleMouseDown(e, element, index) {
    dragState.startX = e.clientX;
    dragState.startY = e.clientY;
    dragState.draggedElement = element;
    dragState.draggedIndex = index;
    
    const rect = element.getBoundingClientRect();
    dragState.offsetX = e.clientX - rect.left;
    dragState.offsetY = e.clientY - rect.top;
    
    eventHandlers.mousemove = handleMouseMove;
    eventHandlers.mouseup = handleMouseUp;
    document.addEventListener('mousemove', eventHandlers.mousemove);
    document.addEventListener('mouseup', eventHandlers.mouseup);
    
    e.preventDefault();
}

function handleMouseMove(e) {
    const moveX = e.clientX - dragState.startX;
    const moveY = e.clientY - dragState.startY;
    const distance = Math.sqrt(moveX * moveX + moveY * moveY);
    
    if (!dragState.isDragging && distance > DRAG_THRESHOLD) {
        startDragging(e);
    }
    
    if (dragState.isDragging) {
        const x = e.clientX - dragState.containerRect.left - dragState.offsetX;
        const y = e.clientY - dragState.containerRect.top - dragState.offsetY;
        
        dragState.draggedElement.style.left = x + 'px';
        dragState.draggedElement.style.top = y + 'px';
        
        updateDropPosition(e);
    }
}

function startDragging(e) {
    dragState.isDragging = true;
    const container = document.getElementById('chordSequence');
    dragState.containerRect = container.getBoundingClientRect();
    
    const rect = dragState.draggedElement.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    dragState.draggedElement.style.width = width + 'px';
    dragState.draggedElement.style.height = height + 'px';
    dragState.draggedElement.style.boxSizing = 'border-box';
    
    dragState.placeholder = document.createElement('div');
    dragState.placeholder.className = 'placeholder';
    dragState.placeholder.style.width = rect.width + 'px';
    dragState.placeholder.style.height = rect.height + 'px';
    dragState.placeholder.style.opacity = '0';
    
    container.insertBefore(dragState.placeholder, dragState.draggedElement);
    
    dragState.draggedElement.classList.add('dragging');
    dragState.draggedElement.style.left = (rect.left - dragState.containerRect.left) + 'px';
    dragState.draggedElement.style.top = (rect.top - dragState.containerRect.top) + 'px';
    
    dragState.currentDropIndex = dragState.draggedIndex;
}

function updateDropPosition(e) {
    const container = document.getElementById('chordSequence');
    const allElements = [...container.querySelectorAll('.chord-tag:not(.dragging)')];
    
    if (allElements.length === 0) {
        return;
    }
    
    if (dragState.isAnimatingPlaceholder) {
        return;
    }
    
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    let newIndex = allElements.length;
    
    const rows = [];
    let currentRow = [];
    let currentRowY = null;
    
    allElements.forEach((element, index) => {
        const rect = element.getBoundingClientRect();
        const elementY = rect.top + rect.height / 2;
        
        if (currentRowY === null || Math.abs(elementY - currentRowY) < ROW_TOLERANCE) {
            currentRow.push({element, index, rect});
            if (currentRowY === null) currentRowY = elementY;
        } else {
            rows.push({elements: currentRow, y: currentRowY});
            currentRow = [{element, index, rect}];
            currentRowY = elementY;
        }
    });
    if (currentRow.length > 0) {
        rows.push({elements: currentRow, y: currentRowY});
    }
    
    let targetRow = null;
    let minDistance = Infinity;
    let targetRowIndex = -1;
    
    rows.forEach((row, rowIdx) => {
        const distance = Math.abs(mouseY - row.y);
        if (distance < minDistance) {
            minDistance = distance;
            targetRow = row;
            targetRowIndex = rowIdx;
        }
    });
    
    if (dragState.lastTargetRow !== null && targetRowIndex !== dragState.lastTargetRow) {
        const oldRowY = rows[dragState.lastTargetRow]?.y || 0;
        const newRowY = targetRow?.y || 0;
        
        if (minDistance > ROW_CHANGE_THRESHOLD) {
            targetRow = rows[dragState.lastTargetRow];
            targetRowIndex = dragState.lastTargetRow;
        }
    }
    
    dragState.lastTargetRow = targetRowIndex;
    
    if (targetRow) {
        newIndex = targetRow.elements[targetRow.elements.length - 1].index + 1;
        
        for (let i = 0; i < targetRow.elements.length; i++) {
            const rect = targetRow.elements[i].rect;
            const midpoint = rect.left + rect.width / 2;
            
            if (mouseX < midpoint) {
                newIndex = targetRow.elements[i].index;
                break;
            }
        }
    }
    
    if (newIndex > dragState.draggedIndex) {
        newIndex++;
    }
    
    if (newIndex !== dragState.currentDropIndex && dragState.placeholder) {
        dragState.currentDropIndex = newIndex;
        dragState.isAnimatingPlaceholder = true;
        
        if (dragState.placeholder.style.opacity === '0') {
            dragState.placeholder.style.opacity = '';
        }
        
        animateLayoutChange(container, () => {
            if (dragState.placeholder.parentNode) {
                dragState.placeholder.remove();
            }
            
            const allElementsWithPlaceholder = [...container.children];
            if (newIndex >= allElementsWithPlaceholder.length) {
                container.appendChild(dragState.placeholder);
            } else {
                container.insertBefore(dragState.placeholder, allElementsWithPlaceholder[newIndex]);
            }
        });
        
        setTimeout(() => {
            dragState.isAnimatingPlaceholder = false;
        }, ANIMATION_DURATION);
    }
}

function handleMouseUp(e) {
    if (eventHandlers.mousemove) {
        document.removeEventListener('mousemove', eventHandlers.mousemove);
        eventHandlers.mousemove = null;
    }
    if (eventHandlers.mouseup) {
        document.removeEventListener('mouseup', eventHandlers.mouseup);
        eventHandlers.mouseup = null;
    }
    
    if (dragState.isDragging) {
        const container = document.getElementById('chordSequence');
        
        let finalIndex = dragState.currentDropIndex;
        
        if (dragState.placeholder && dragState.placeholder.parentNode) {
            const allElements = [...container.children];
            for (let i = 0; i < allElements.length; i++) {
                if (allElements[i] === dragState.placeholder) {
                    finalIndex = i;
                    if (i > dragState.draggedIndex) {
                        finalIndex--;
                    }
                    break;
                }
            }
        } else {
            finalIndex = dragState.draggedIndex;
        }
        
        if (finalIndex !== dragState.draggedIndex) {
            const [movedChord] = window.chordSequence.splice(dragState.draggedIndex, 1);
            window.chordSequence.splice(finalIndex, 0, movedChord);
            
            const newActiveDropzones = new Map();
            hoverState.activeDropzones.forEach((element, idx) => {
                let newIdx = idx;
                if (idx > dragState.draggedIndex && idx <= finalIndex) {
                    newIdx--;
                } else if (idx < dragState.draggedIndex && idx > finalIndex) {
                    newIdx++;
                }
                newActiveDropzones.set(newIdx, element);
            });
            hoverState.activeDropzones = newActiveDropzones;
            
            if (window.activeInsertionPoint !== null) {
                if (window.activeInsertionPoint > dragState.draggedIndex && window.activeInsertionPoint <= finalIndex) {
                    window.activeInsertionPoint--;
                } else if (window.activeInsertionPoint < dragState.draggedIndex && window.activeInsertionPoint > finalIndex) {
                    window.activeInsertionPoint++;
                }
            }
        }
        
        Object.keys(dragState).forEach(key => {
            if (typeof dragState[key] === 'boolean') {
                dragState[key] = false;
            } else if (typeof dragState[key] === 'number') {
                dragState[key] = key.includes('Index') ? null : 0;
            } else {
                dragState[key] = null;
            }
        });
        
        window.updateSequenceDisplay();
    }
}

// Export for use in other modules
window.dragState = dragState;
window.hoverState = hoverState;
window.eventHandlers = eventHandlers;
window.animateLayoutChange = animateLayoutChange;
window.cleanupEventListeners = cleanupEventListeners;
window.handleDropzoneClick = handleDropzoneClick;
window.handleRemoveChord = handleRemoveChord;
window.handleContainerMouseMove = handleContainerMouseMove;
window.handleContainerMouseLeave = handleContainerMouseLeave;
window.showHoverDropzone = showHoverDropzone;
window.hideHoverDropzone = hideHoverDropzone;
window.handleMouseDown = handleMouseDown;
window.handleMouseMove = handleMouseMove;
window.handleMouseUp = handleMouseUp;
window.startDragging = startDragging;
window.updateDropPosition = updateDropPosition;