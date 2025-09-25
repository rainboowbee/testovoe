const intro = document.getElementById('intro');
const startBtn = document.getElementById('StartTrening');
const learnBtn = document.getElementById('StartLearn');

learnBtn.addEventListener('click', () => alert("Запускаем обучение..."));

startBtn.addEventListener('click', () => {
    intro.style.display = 'none';

    const app = new PIXI.Application({
        width: 632,
        height: 478,
        backgroundColor: 0x1099bb,
    });
    document.getElementById('game-container').appendChild(app.view);

    PIXI.Loader.shared
        .add('room', 'items/room.png')
        .add('picture', 'items/picture.png')
        .add('room1', 'items/room1.png')
        .load((loader, resources) => {

        const roomTexture = resources.room.texture;
        const pictureTexture = resources.picture.texture;
        const room1Texture = resources.room1.texture;

        const clockCenter = { x: 500, y: 100 };
        const arrowTexture = new PIXI.Texture(roomTexture.baseTexture, new PIXI.Rectangle(675, 998, 17, 5)); 
        const arrow = new PIXI.Sprite(arrowTexture);

        arrow.anchor.set(0.5, 0); 
        arrow.x = clockCenter.x;
        arrow.y = clockCenter.y;

        app.stage.addChild(arrow);

        let angle = 0;
        const rotationSpeed = 0.02;

        const roomSprite = new PIXI.Sprite(new PIXI.Texture(roomTexture.baseTexture, new PIXI.Rectangle(0,0,1000,700)));
        roomSprite.x = -70;
        roomSprite.y = 0;
        roomSprite.scale.set(0.75);
        app.stage.addChild(roomSprite);

        const allItems = [];
        const itemWidth = 63;
        const itemHeight = 63;
        const itemY = 700; 
        const totalItems = 8; 
        const itemX = 181;

        for (let i = 0; i < totalItems; i++) {
            allItems.push(new PIXI.Texture(
                roomTexture.baseTexture,
                new PIXI.Rectangle(itemX + i * itemWidth, itemY, itemWidth, itemHeight)
            ));
        }

        const checkTexture = new PIXI.Texture(pictureTexture.baseTexture, new PIXI.Rectangle(0, 80, 143, 120));
        const crossTexture = new PIXI.Texture(pictureTexture.baseTexture, new PIXI.Rectangle(0, 200, 115, 120));

        const spawnPoints = [
            {x: 230, y: 205},
            {x: 300, y: 205},
            {x: 370, y: 205},
        ];
        const scale = 0.5;
        let currentSprites = [];

        function shuffleArray(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        }

        function placeRandomItems() {
            currentSprites.forEach(s => { if (s && s.parent) app.stage.removeChild(s); });
            currentSprites = [];

            const pool = allItems.slice();
            shuffleArray(pool);
            const chosen = pool.slice(0, 3);

            chosen.forEach((tex, idx) => {
                const sp = new PIXI.Sprite(tex);
                sp.x = spawnPoints[idx].x;
                sp.y = spawnPoints[idx].y;
                sp.scale.set(scale);
                app.stage.addChild(sp);
                currentSprites.push(sp);
            });
        }

        placeRandomItems();

        const rememberBtn = document.createElement('button');
        rememberBtn.textContent = 'Запомнил';
        Object.assign(rememberBtn.style, {
            position: 'absolute',
            bottom: '10px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 20px',
            fontSize: '16px',
            borderRadius: '25px',
            border: '2px solid #fff',
            backgroundColor: 'transparent',
            color: '#fff',
            cursor: 'pointer',
        });
        document.getElementById('game-container').appendChild(rememberBtn);

        const catFrameSpecMain = { x: 150, y: 950, w: 49, h: 49 }; 
        const catTextureMain = new PIXI.Texture(roomTexture.baseTexture, new PIXI.Rectangle(
            catFrameSpecMain.x, catFrameSpecMain.y, catFrameSpecMain.w, catFrameSpecMain.h
        ));

        const catFrameSpecSecond = { x: 455, y: 640, w: 59, h: 55 }; 
        const catTextureSecond = new PIXI.Texture(room1Texture.baseTexture, new PIXI.Rectangle(
            catFrameSpecSecond.x, catFrameSpecSecond.y, catFrameSpecSecond.w, catFrameSpecSecond.h
        ));

        const catPositionsMain = [
            { x: 100, y: 202 },
            { x: 500, y: 202 }
        ];
        let catPositionIndex = 0;

        const catPositionSecond = { x: 450, y: 45 };

        const catMain = new PIXI.Sprite(catTextureMain);
        catMain.scale.set(0.8);
        catMain.x = catPositionsMain[catPositionIndex].x;
        catMain.y = catPositionsMain[catPositionIndex].y;
        app.stage.addChild(catMain);

        function toggleCatMain() {
            catPositionIndex = 1 - catPositionIndex;
            catMain.x = catPositionsMain[catPositionIndex].x;
            catMain.y = catPositionsMain[catPositionIndex].y;
        }

        rememberBtn.addEventListener('click', () => {
            if (!currentSprites || currentSprites.length === 0) return;

            const texturesBeforeHide = currentSprites.map(s => s.texture);
            const removedIndex = Math.floor(Math.random() * texturesBeforeHide.length);
            const removedTexture = texturesBeforeHide[removedIndex];

            currentSprites.forEach(s => { if (s) s.visible = false; });
            rememberBtn.style.display = 'none';

            const overlay = new PIXI.Sprite(room1Texture);
            overlay.x = roomSprite.x;
            overlay.y = roomSprite.y;
            overlay.scale.set(roomSprite.scale.x);
            overlay.alpha = 0;
            app.stage.addChild(overlay);

            const catSecond = new PIXI.Sprite(catTextureSecond);
            catSecond.scale.set(0.9);
            catSecond.x = catPositionSecond.x;
            catSecond.y = catPositionSecond.y;
            overlay.addChild(catSecond);

            const fadeDur = 500;
            const tStart = performance.now();

            function fadeIn(now) {
                const t = (now - tStart) / fadeDur;
                overlay.alpha = Math.min(Math.max(t, 0), 1);
                if (t < 1) requestAnimationFrame(fadeIn);
                else {
                    setTimeout(() => {
                        const tOut = performance.now();
                        requestAnimationFrame(function fadeOut(nowOut) {
                            const p = (nowOut - tOut) / fadeDur;
                            overlay.alpha = Math.max(1 - p, 0);
                            if (p < 1) requestAnimationFrame(fadeOut);
                            else {
                                if (overlay.parent) app.stage.removeChild(overlay);
                                toggleCatMain(); // чередуем кота на основной сцене
                                currentSprites.forEach(s => { if (s && s.parent) app.stage.removeChild(s); });
                                currentSprites = [];

                                const remainingTextures = texturesBeforeHide.filter((t, idx) => idx !== removedIndex);
                                remainingTextures.forEach((tex, idx) => {
                                    const sp = new PIXI.Sprite(tex);
                                    sp.x = spawnPoints[idx].x;
                                    sp.y = spawnPoints[idx].y;
                                    sp.scale.set(0);
                                    app.stage.addChild(sp);
                                    currentSprites.push(sp);

                                    const animStart = performance.now();
                                    const animDur = 250;
                                    (function grow(nowG){
                                        const prog = (nowG - animStart) / animDur;
                                        const sVal = Math.min(Math.max(prog, 0), 1) * scale;
                                        sp.scale.set(sVal);
                                        if (prog < 1) requestAnimationFrame(grow);
                                    })(performance.now());
                                });

                                showOptionsWithCorrect(removedTexture);
                            }
                        });
                    }, 1000);
                }
            }

            requestAnimationFrame(fadeIn);
        });

        function showOptionsWithCorrect(correctTexture) {
            const optionsContainer = document.createElement('div');
            Object.assign(optionsContainer.style, {
                position: 'absolute',
                bottom: '10px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
                zIndex: 9999,
            });
            document.getElementById('game-container').appendChild(optionsContainer);

            const pool = allItems.filter(t => t !== correctTexture).slice();
            shuffleArray(pool);
            const distractors = pool.slice(0, 2);

            const finalOptions = [correctTexture, ...distractors];
            shuffleArray(finalOptions);

            finalOptions.forEach(tex => {
                const btn = document.createElement('button');
                Object.assign(btn.style, {
                    padding: '6px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    transition: 'transform 180ms ease',
                    transformOrigin: 'center',
                });

                const spriteForButton = new PIXI.Sprite(tex);
                spriteForButton.width = 48;
                spriteForButton.height = 48;
                const optionApp = new PIXI.Application({ width: 48, height: 48, transparent: true });
                btn.appendChild(optionApp.view);
                optionApp.stage.addChild(spriteForButton);

                btn.addEventListener('mouseenter', () => {
                    btn.style.transform = 'rotate(40deg)';
                });
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = 'rotate(0deg)';
                });

                optionsContainer.appendChild(btn);

                btn.addEventListener('click', () => {
                    const isCorrect = (tex === correctTexture);

                    if (isCorrect && checkTexture) showMarkSprite(checkTexture, true);
                    else if (!isCorrect && crossTexture) showMarkSprite(crossTexture, false);

                    Array.from(optionsContainer.querySelectorAll('button')).forEach(b => b.disabled = true);

                    setTimeout(() => {
                        if (optionsContainer.parentNode) optionsContainer.parentNode.removeChild(optionsContainer);
                        currentSprites.forEach(s => { if (s && s.parent) app.stage.removeChild(s); });
                        currentSprites = [];
                        placeRandomItems();
                        rememberBtn.style.display = 'block';
                    }, 1000);
                });
            });
        }

        function showMarkSprite(tex, isCorrect) {
            const mark = new PIXI.Sprite(tex);
            mark.anchor.set(0.5);
            mark.x = app.renderer.width / 2;
            mark.y = app.renderer.height / 2;
            mark.width = 120;
            mark.height = 120;
            mark.alpha = 1;
            app.stage.addChild(mark);

            const start = performance.now();
            const duration = 1000;

            function animate(now) {
                const t = now - start;
                const prog = Math.min(t / duration, 1);
                mark.rotation = Math.sin(t * 0.02) * 0.3 * (1 - prog);
                if (prog < 1) requestAnimationFrame(animate);
                else app.stage.removeChild(mark);
            }
            requestAnimationFrame(animate);
        }

        const fishFramesSpec = {
            turnLeft:  { x: 0,   y: 998, w: 5,  h: 9 },
            turnRight: { x: 202, y: 950, w: 8,  h: 9 },
            swimLeft:  { x: 645, y: 998, w: 15, h: 9 },
            swimRight: { x: 660, y: 998, w: 15, h: 9 },
        };

        const fishTextures = {};
        for (const [key, spec] of Object.entries(fishFramesSpec)) {
            fishTextures[key] = new PIXI.Texture(roomTexture.baseTexture, new PIXI.Rectangle(spec.x, spec.y, spec.w, spec.h));
        }

        const fish = new PIXI.Sprite(fishTextures.swimRight);
        fish.x = 485; 
        fish.y = 125; 
        fish.scale.set(0.7); 
        app.stage.addChild(fish);

        let direction = 1; 
        let speed = 0.15; 
        let leftLimit = 485;
        let rightLimit = 505;
        let turning = false;
        let turnStart = 0;

        app.ticker.add((delta) => {
            if (turning) {
                if (performance.now() - turnStart > 505) { 
                    turning = false;
                    direction *= -1;
                    fish.texture = direction === 1 ? fishTextures.swimRight : fishTextures.swimLeft;
                }
                return;
            }

            fish.x += speed * direction * delta;

            if (direction === 1 && fish.x >= rightLimit) {
                fish.texture = fishTextures.turnLeft;
                turning = true;
                turnStart = performance.now();
            } else if (direction === -1 && fish.x <= leftLimit) {
                fish.texture = fishTextures.turnRight;
                turning = true;
                turnStart = performance.now();
            }

            angle += rotationSpeed * delta;
            arrow.rotation = angle;
        });

    });
});
