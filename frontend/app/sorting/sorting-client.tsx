"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import "./sorting.css";
import { assignUserHouse } from "@/actions/user-progress";

type Scores = {
    crimson: number;
    slytherin: number;
    sapphire: number;
    amber: number;
};

type GameData = {
    [key: string]: {
        bg: string;
        theme: { color: string; shadow: string; glow: string };
        points: Partial<Scores>;
        houses: Array<{
            id: string;
            name: string;
            img: string;
            fallback?: string;
            points: Partial<Scores>;
        }>;
    } | any; // allow loose typing for pets
};

const gameData: any = {
    forest: {
        bg: 'bg-forest',
        theme: { color: '#a5c9ca', shadow: '#0b1a20', glow: 'rgba(165, 201, 202, 0.5)' },
        points: { amber: 2, sapphire: 1, crimson: 1 },
        houses: [
            { id: 'white-moon', name: 'White Moon', img: '/antigravity/white moon.jpg', points: { amber: 2, sapphire: 1, crimson: 1 } },
            { id: 'red-moon', name: 'Red Moon', img: '/antigravity/red moon.jpg', points: { crimson: 2, slytherin: 1, amber: 1 } },
            { id: 'blue-moon', name: 'Blue Moon', img: '/antigravity/bule moon.jpg', points: { sapphire: 2, amber: 1, slytherin: 1 } }
        ]
    },
    ruins: {
        bg: 'bg-ruins',
        theme: { color: '#d6b26e', shadow: '#1a1205', glow: 'rgba(214, 178, 110, 0.6)' },
        points: { sapphire: 2, amber: 1, slytherin: 1 },
        houses: [
            { id: 'blade', name: 'The Blade', img: '/antigravity/the blade.jpg', points: { crimson: 2, sapphire: 1, slytherin: 1 } },
            { id: 'chalice', name: 'The Chalice', img: '/antigravity/chalice.jpg', points: { amber: 2, sapphire: 1, crimson: 1 } },
            { id: 'scroll', name: 'The Scroll', img: '/antigravity/scroll.jpeg', points: { sapphire: 2, amber: 1, slytherin: 1 } }
        ]
    },
    shadow: {
        bg: 'bg-shadow',
        theme: { color: '#8e44ad', shadow: '#10051a', glow: 'rgba(142, 68, 173, 0.5)' },
        points: { slytherin: 2, crimson: 1, amber: 1 },
        houses: [
            { id: 'vampire-castle', name: 'Vampire Castle', img: '/antigravity/castle.jpg', points: { slytherin: 2, sapphire: 1, crimson: 1 } },
            { id: 'black-flame', name: 'Black Flame', img: '/antigravity/flame.png', points: { crimson: 2, slytherin: 1, amber: 1 } },
            { id: 'veiled-crown', name: 'Veiled Crown', img: '/antigravity/crown.jpg', points: { slytherin: 2, sapphire: 1, amber: 1 } }
        ]
    },
    pets: {
        cat: { points: { crimson: 2, slytherin: 2 } },
        toad: { points: { amber: 2, slytherin: 2 } },
        owl: { points: { sapphire: 2, amber: 2 } }
    }
};

export const SortingClient = () => {
    const router = useRouter();
    const [scene, setScene] = useState("s-intro");
    const [activeBg, setActiveBg] = useState("bg-intro");

    // State to hold dynamic house cards for step 2
    const [houseCards, setHouseCards] = useState<any[]>([]);

    const [scores, setScores] = useState<Scores>({ crimson: 0, slytherin: 0, sapphire: 0, amber: 0 });
    const [selections, setSelections] = useState<{ layer1: string | null, layer2: number | null, layer3: string | null }>({
        layer1: null,
        layer2: null,
        layer3: null
    });

    const addPoints = (pointsObj: any, currentScores: Scores) => {
        const newScores = { ...currentScores };
        for (const [house, val] of Object.entries(pointsObj)) {
            if ((newScores as any)[house] !== undefined) {
                (newScores as any)[house] += val as number;
            }
        }
        return newScores;
    };

    const transitionScene = (nextId: string, bgId: string | null) => {
        // Simple state transition with CSS handling animations via 'active' class
        setScene(""); // clearance
        if (bgId) setActiveBg(bgId);

        // Artificial delay for cinematic feel
        setTimeout(() => {
            setScene(nextId);
        }, 100); // reduced from 800ms for slightly snappier feel in React, or keep it long? 
        // Original was 800ms to allow fade out. 
    };

    const goToPathSelection = () => {
        transitionScene('s-path', null);
    };

    const choosePath = (pathKey: string) => {
        const data = gameData[pathKey];
        const newScores = addPoints(data.points, { crimson: 0, slytherin: 0, sapphire: 0, amber: 0 }); // Reset scores here

        setScores(newScores);
        setSelections({ ...selections, layer1: pathKey });
        setHouseCards(data.houses);

        // Update CSS Variables via document.documentElement
        document.documentElement.style.setProperty('--theme-color', data.theme.color);
        document.documentElement.style.setProperty('--theme-shadow', data.theme.shadow);
        document.documentElement.style.setProperty('--theme-glow', data.theme.glow);

        transitionScene('s-houses', data.bg);
    };

    const selectHouse = (index: number) => {
        if (!selections.layer1) return;

        const pathData = gameData[selections.layer1];
        const house = pathData.houses[index];

        const newScores = addPoints(house.points, scores);
        setScores(newScores);
        setSelections(prev => ({ ...prev, layer2: index }));

        transitionScene('s-pets', null);
    };

    const calculateWinner = (finalScores: Scores, finalSelections: typeof selections) => {
        let maxScore = -1;
        let winners: string[] = [];

        // 1. Find max score
        for (const house in finalScores) {
            const score = (finalScores as any)[house];
            if (score > maxScore) {
                maxScore = score;
                winners = [house];
            } else if (score === maxScore) {
                winners.push(house);
            }
        }

        // 2. Tie-Breaker Logic
        if (winners.length > 1) {
            const getPointsForLayer = (layer: number) => {
                if (layer === 3 && finalSelections.layer3) return gameData.pets[finalSelections.layer3].points;
                if (layer === 2 && finalSelections.layer1 && finalSelections.layer2 !== null) return gameData[finalSelections.layer1].houses[finalSelections.layer2].points;
                if (layer === 1 && finalSelections.layer1) return gameData[finalSelections.layer1].points;
                return {};
            };

            const resolveTieAtLayer = (currentWinners: string[], layer: number) => {
                const layerPoints = getPointsForLayer(layer);
                let localMax = -1;
                let localWinners: string[] = [];

                currentWinners.forEach(house => {
                    const p = layerPoints[house] || 0;
                    if (p > localMax) {
                        localMax = p;
                        localWinners = [house];
                    } else if (p === localMax) {
                        localWinners.push(house);
                    }
                });

                return localWinners;
            };

            winners = resolveTieAtLayer(winners, 3);
            if (winners.length > 1) winners = resolveTieAtLayer(winners, 2);
            if (winners.length > 1) winners = resolveTieAtLayer(winners, 1);
        }

        return winners[0];
    };

    const selectPet = async (petId: string) => {
        const petPoints = gameData.pets[petId].points;
        const finalScores = addPoints(petPoints, scores);
        const finalSelections = { ...selections, layer3: petId };

        setScores(finalScores);
        setSelections(finalSelections);

        const winner = calculateWinner(finalScores, finalSelections);
        console.log("Winner:", winner);

        const houseDetails = getHouseDetails(winner);
        document.documentElement.style.setProperty('--theme-color', houseDetails.color);
        document.documentElement.style.setProperty('--theme-glow', houseDetails.color);

        transitionScene('s-result', null);

        // Save to Backend immediately or wait for button? User says "After house is assigned... user redirects".
        // Let's save it now so the "Reveal My House" button just redirects.
        try {
            await assignUserHouse(winner);
        } catch (e) {
            console.error("Failed to save house", e);
        }
    };

    const getHouseDetails = (houseKey: string) => {
        const map: any = {
            crimson: { name: 'House Crimson', color: '#800000', crest: '/antigravity/CRIMSON.png' },
            slytherin: { name: 'House Slytherin', color: '#2ecc71', crest: '/antigravity/SLYTHERIN.png' },
            sapphire: { name: 'House Sapphire', color: '#2980b9', crest: '/antigravity/SAPPHIRE.png' },
            amber: { name: 'House Amber', color: '#f39c12', crest: '/antigravity/AMBER.png' }
        };
        return map[houseKey] || map.crimson;
    };

    // Parallax Effect
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const x = e.clientX;
            const y = e.clientY;

            // Cursor
            const dot = document.getElementById('cursor-dot');
            const light = document.getElementById('cursor-light');
            if (dot) dot.style.transform = `translate(${x}px, ${y}px)`;
            if (light) light.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;

            // Background Parallax
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            const dx = (x - cx) * 0.015;
            const dy = (y - cy) * 0.015;

            document.querySelectorAll('.bg-layer.active').forEach((bg: any) => {
                bg.style.transform = `scale(1.1) translate(${dx}px, ${dy}px)`;
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const revealHouse = () => {
        window.location.href = "/house";
    };

    return (
        <div className="sorting-body">
            {/* Visual Layers */}
            <div id="cursor-light"></div>
            <div id="cursor-dot"></div>

            {/* Backgrounds */}
            <div id="bg-intro" className={`bg-layer ${activeBg === 'bg-intro' ? 'active' : ''}`} style={{ backgroundImage: "url('https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2544')" }}></div>
            <div id="bg-forest" className={`bg-layer ${activeBg === 'bg-forest' ? 'active' : ''}`} style={{ backgroundImage: "url('/antigravity/moonlit.png')" }}></div>
            <div id="bg-ruins" className={`bg-layer ${activeBg === 'bg-ruins' ? 'active' : ''}`} style={{ backgroundImage: "url('https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2568')" }}></div>
            <div id="bg-shadow" className={`bg-layer ${activeBg === 'bg-shadow' ? 'active' : ''}`} style={{ backgroundImage: "url('/antigravity/shadow-bg-final.png')" }}></div>

            <div id="fog"></div>
            <div id="vignette"></div>

            <div id="stage">
                {/* Scene 1: Intro */}
                <section id="s-intro" className={`scene ${scene === 's-intro' ? 'active' : ''}`}>
                    <h1>The Sorting Ceremony</h1>
                    <h2>Let the Magic Choose</h2>
                    <button className="btn-main" onClick={goToPathSelection}>Choose Your House</button>
                </section>

                {/* Scene 2: Path Selection */}
                <section id="s-path" className={`scene ${scene === 's-path' ? 'active' : ''}`}>
                    <h2>Choose Your Path</h2>
                    <div className="sorting-cards-container">
                        <div className="sorting-card" onClick={() => choosePath('forest')}>
                            <img className="sorting-card-img" src="/antigravity/moonlit.png" alt="Moonlight Forest" />
                            <div className="sorting-card-overlay"></div>
                            <div className="sorting-card-title">Moonlight Forest</div>
                        </div>
                        <div className="sorting-card" onClick={() => choosePath('ruins')}>
                            <img className="sorting-card-img" src="/antigravity/ancient ruins.png" alt="Ancient Ruins" />
                            <div className="sorting-card-overlay"></div>
                            <div className="sorting-card-title">Ancient Ruins</div>
                        </div>
                        <div className="sorting-card" onClick={() => choosePath('shadow')}>
                            <img className="sorting-card-img" src="/antigravity/shadowed lane.png" alt="Shadowed Lane" />
                            <div className="sorting-card-overlay"></div>
                            <div className="sorting-card-title">Shadowed Lane</div>
                        </div>
                    </div>
                </section>

                {/* Scene 3: House Selection */}
                <section id="s-houses" className={`scene ${scene === 's-houses' ? 'active' : ''}`}>
                    <h2>Select Your Artifact</h2>
                    <div className="sorting-cards-container" id="house-cards-area">
                        {houseCards.map((house, index) => (
                            <div key={house.id} className="sorting-card" onClick={() => selectHouse(index)}>
                                <img className="sorting-card-img" src={house.img} alt={house.name} />
                                <div className="sorting-card-overlay"></div>
                                <div className="sorting-card-title">{house.name}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Scene 4: Pet Selection */}
                <section id="s-pets" className={`scene ${scene === 's-pets' ? 'active' : ''}`}>
                    <h1>Which pet calls to you?</h1>
                    <h2>Choose a category to continue</h2>
                    <div className="sorting-cards-container">
                        <div className="pet-card" onClick={() => selectPet('cat')}>
                            <img className="pet-img" src="/antigravity/pet-cat.png" alt="Cats" />
                            <div className="pet-overlay"></div>
                            <div className="pet-label">Cats</div>
                            <button className="btn-pet">Select</button>
                        </div>
                        <div className="pet-card" onClick={() => selectPet('toad')}>
                            <img className="pet-img" src="/antigravity/pet-toad.png" alt="Toads" />
                            <div className="pet-overlay"></div>
                            <div className="pet-label">Toads</div>
                            <button className="btn-pet">Select</button>
                        </div>
                        <div className="pet-card" onClick={() => selectPet('owl')}>
                            <img className="pet-img" src="/antigravity/owl.png" alt="Owls" />
                            <div className="pet-overlay"></div>
                            <div className="pet-label">Owls</div>
                            <button className="btn-pet">Select</button>
                        </div>
                    </div>
                </section>

                {/* Scene 5: Result */}
                <section id="s-result" className={`scene ${scene === 's-result' ? 'active' : ''}`}>
                    <div className="crystal-ball-bg" style={{ backgroundImage: "url('/antigravity/crystal-ball-transparent.png')" }}></div>
                    <div id="result-content">
                        <h2 style={{ fontSize: '1.5rem', letterSpacing: '0.2em', color: '#fff', textShadow: '0 0 20px var(--theme-color)', marginBottom: '2rem' }}>
                            &ldquo;The crystal knows where you belong.&rdquo;
                        </h2>
                        <button className="btn-main" onClick={revealHouse}>Reveal My House</button>
                    </div>
                </section>
            </div>
        </div>
    );
};
