"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./house.css";

interface HouseClientProps {
    houseName: string;
}

const houseDetails: Record<string, any> = {
    crimson: {
        id: "crimson",
        name: "House Crimson",
        color: "#800000",
        crest: "/antigravity/CRIMSON.png",
        motto: "Strength in Passion",
        traits: ["Bravery", "Determination", "Leadership"],
        relic: "The Black Flame",
        guardian: "Crimson Lion"
    },
    slytherin: { // keeping internal ID 'slytherin' but displaying name as appropriate if needed.
        id: "slytherin",
        name: "House Slytherin",
        color: "#2ecc71",
        crest: "/antigravity/SLYTHERIN.png",
        motto: "Ambition Defined",
        traits: ["Cunning", "Resourcefulness", "Pride"],
        relic: "The Serpent's Key",
        guardian: "Emerald Snake"
    },
    sapphire: {
        id: "sapphire",
        name: "House Sapphire",
        color: "#2980b9",
        crest: "/antigravity/SAPPHIRE.png",
        motto: "Wisdom Above All",
        traits: ["Intelligence", "Creativity", "Wit"],
        relic: "The Crystal Eye",
        guardian: "Azure Raven"
    },
    amber: {
        id: "amber",
        name: "House Amber",
        color: "#f39c12",
        crest: "/antigravity/AMBER.png",
        motto: "Loyalty Unbroken",
        traits: ["Patience", "Dedication", "Fairness"],
        relic: "The Golden Cup",
        guardian: "Gilded Badger"
    }
    // Fallback?
};

export const HouseClient: React.FC<HouseClientProps> = ({ houseName }) => {
    const router = useRouter();
    const normalizedHouse = houseName?.toLowerCase() || "slytherin"; // default to avoid crash
    const details = houseDetails[normalizedHouse] || houseDetails["slytherin"];

    useEffect(() => {
        // Set theme colors dynamically
        document.documentElement.style.setProperty('--theme-color', details.color);
        document.documentElement.style.setProperty('--secondary', details.color);
    }, [details]);

    const enterArchive = () => {
        window.location.href = "/learn";
    };

    return (
        <div className="house-body">
            <div className="house-main-content">
                {/* Background Layers */}
                <div className="cinematic-bg layer-stars"></div>
                <div className="cinematic-bg layer-fog"></div>
                <div className="cinematic-bg layer-rays"></div>

                {/* Main Banner */}
                <section className="house-banner-section">
                    <img src={details.crest} alt="House Crest" className="static-crest" />
                    <h1 className="house-title">{details.name}</h1>
                    <p className="house-motto">"{details.motto}"</p>
                    <button className="btn-continue" onClick={enterArchive}>Enter Archive</button>
                </section>

                {/* Profile/Details Section */}
                <section className="profile-section">
                    <div className="glass-panel">
                        <h2 className="section-title">House Archives</h2>
                        <p className="section-subtitle">The legacy you now inherit</p>

                        <div className="details-grid">
                            <div className="card-column">
                                <h3>House Traits</h3>
                                <ul className="card-list">
                                    {details.traits.map((trait: string) => (
                                        <li key={trait}>{trait}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="card-column">
                                <h3>Artifacts</h3>
                                <div className="detail-row">
                                    <span className="detail-label">Relic</span>
                                    <span className="detail-value">{details.relic}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Guardian</span>
                                    <span className="detail-value">{details.guardian}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Status</span>
                                    <span className="detail-value" style={{ color: details.color }}>Active Member</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};
