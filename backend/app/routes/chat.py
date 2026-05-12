"""Chatbot and utility routes"""

from fastapi import APIRouter, HTTPException, status
from app.schemas import ChatRequest, ChatResponse
from typing import List

router = APIRouter(prefix="/api", tags=["chat"])


# Simple plant care knowledge base
PLANT_KNOWLEDGE = {
    "watering": {
        "question": "How often should I water my plant?",
        "answer": "Most plants need watering when the top 1-2 inches of soil feels dry. Generally 2-3 times per week, but depends on species and climate.",
    },
    "sunlight": {
        "question": "How much sunlight does a plant need?",
        "answer": "Most plants need 6-8 hours of indirect sunlight daily. Some prefer full sun (8+ hours), while shade-loving plants need 3-4 hours.",
    },
    "temperature": {
        "question": "What's the ideal temperature for plants?",
        "answer": "Most indoor plants prefer temperatures between 65-75°F (18-24°C). Avoid sudden temperature changes and cold drafts.",
    },
    "humidity": {
        "question": "How do I increase humidity for my plants?",
        "answer": "Mist leaves regularly, place on humidity trays with pebbles and water, or use a humidifier. Grouping plants together also helps.",
    },
    "fertilizer": {
        "question": "How often should I fertilize?",
        "answer": "During growing season (spring/summer), fertilize every 2-4 weeks. Reduce to monthly in fall and stop in winter for most plants.",
    },
    "pest": {
        "question": "How do I prevent plant pests?",
        "answer": "Inspect regularly, isolate infected plants, use neem oil, maintain good hygiene, and ensure proper air circulation.",
    },
    "disease": {
        "question": "How do I prevent disease in my plants?",
        "answer": "Avoid overwatering, ensure good air flow, remove dead leaves, use disease-resistant varieties, and sterilize tools.",
    },
}

# Disease-specific recommendations
DISEASE_TIPS = {
    "early_blight": "Remove affected leaves, improve air circulation, and avoid wetting foliage. Apply fungicides like mancozeb.",
    "late_blight": "This is serious - apply copper fungicides, improve drainage, space plants properly, and consider resistant varieties.",
    "powdery_mildew": "Spray with sulfur or neem oil, ensure good air flow, avoid high humidity, and remove affected leaves.",
    "black_rot": "Remove infected parts, sanitize tools between cuts, apply preventive fungicides, and maintain plant health.",
    "leaf_spot": "Remove infected leaves, avoid overhead watering, improve air circulation, and apply copper fungicides.",
    "rust": "Remove infected leaves, improve air circulation, apply sulfur or copper fungicides, and isolate affected plants.",
}


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Simple plant care chatbot endpoint
    Provides advice on plant care, disease prevention, and troubleshooting
    """
    message = request.message.lower().strip()
    suggestions = []

    # Check for specific keywords
    if any(word in message for word in ["water", "watering", "hydration"]):
        response = PLANT_KNOWLEDGE["watering"]["answer"]
        suggestions = [
            "Check soil moisture before watering",
            "Use room temperature water",
            "Water more in summer, less in winter",
        ]

    elif any(word in message for word in ["sun", "light", "sunlight"]):
        response = PLANT_KNOWLEDGE["sunlight"]["answer"]
        suggestions = [
            "Move plant towards a window",
            "Use grow lights if needed",
            "Rotate plant weekly for even growth",
        ]

    elif any(word in message for word in ["humid", "humidity", "dry"]):
        response = PLANT_KNOWLEDGE["humidity"]["answer"]
        suggestions = [
            "Use a humidity tray",
            "Mist leaves in morning",
            "Group plants together",
        ]

    elif any(word in message for word in ["pest", "bugs", "insects"]):
        response = PLANT_KNOWLEDGE["pest"]["answer"]
        suggestions = [
            "Inspect undersides of leaves",
            "Use neem oil spray",
            "Isolate affected plants",
            "Use sticky traps for monitoring",
        ]

    elif any(word in message for word in ["disease", "sick", "ill", "spots"]):
        response = "Plant diseases can be fungal, bacterial, or viral. Common issues: powdery mildew, leaf spots, rust, blight. "
        response += "Use appropriate fungicides and improve air circulation. Consider removing severely affected leaves."
        suggestions = [
            "Upload an image for disease detection",
            "Improve air circulation",
            "Apply preventive fungicides",
        ]

    elif any(word in message for word in ["fertilizer", "nutrients", "feeding"]):
        response = PLANT_KNOWLEDGE["fertilizer"]["answer"]
        suggestions = [
            "Use balanced fertilizer (10-10-10)",
            "Follow package dosage",
            "Dilute to half strength if unsure",
        ]

    elif any(word in message for word in ["temperature", "cold", "heat", "frost"]):
        response = PLANT_KNOWLEDGE["temperature"]["answer"]
        suggestions = [
            "Keep away from heating vents",
            "Avoid cold drafts",
            "Move away from AC in summer",
        ]

    else:
        response = (
            "I'm a plant care assistant! I can help with watering, sunlight, humidity, "
            "pests, diseases, fertilizing, and temperature. What would you like to know? "
            "You can also upload a plant image for disease detection."
        )
        suggestions = [
            "Ask about watering frequency",
            "Ask about sunlight requirements",
            "Upload image for disease detection",
        ]

    return {
        "response": response,
        "suggestions": suggestions,
    }


@router.get("/diseases")
async def get_all_diseases():
    """Get list of all recognized plant diseases"""
    from app.services.disease import DiseaseService

    diseases = DiseaseService.get_all_diseases()
    return {
        "total": len(diseases),
        "diseases": diseases,
    }


@router.get("/tips")
async def get_plant_tips():
    """Get general plant care tips"""
    tips = [
        {
            "title": "Watering Tips",
            "tips": [
                "Wait until top 1-2 inches of soil is dry",
                "Use room temperature water",
                "Water more in summer, less in winter",
                "Avoid wetting foliage to prevent disease",
            ],
        },
        {
            "title": "Light Requirements",
            "tips": [
                "Most plants need 6-8 hours daily",
                "South-facing windows provide most light",
                "Rotate plant every 1-2 weeks for even growth",
                "Clean leaves monthly for better light absorption",
            ],
        },
        {
            "title": "Common Mistakes",
            "tips": [
                "Overwatering is the #1 killer of houseplants",
                "Cold water can shock tropical plants",
                "Sudden environmental changes stress plants",
                "Ignoring pest infestations early on",
            ],
        },
        {
            "title": "Disease Prevention",
            "tips": [
                "Good air circulation prevents fungal diseases",
                "Remove dead leaves promptly",
                "Isolate new plants before introducing to collection",
                "Sterilize tools between plants",
            ],
        },
    ]
    return {"tips": tips}
