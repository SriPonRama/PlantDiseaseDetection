"""Disease information and medicine recommendation service"""

from typing import Dict, List, Optional, Tuple


class Medicine:
    """Medicine/treatment information"""

    def __init__(
        self,
        name: str,
        type: str,
        dosage: Optional[str] = None,
        price: Optional[float] = None,
        buy_link: Optional[str] = None,
        description: Optional[str] = None,
    ):
        self.name = name
        self.type = type  # synthetic, organic, natural
        self.dosage = dosage
        self.price = price
        self.buy_link = buy_link
        self.description = description

    def to_dict(self):
        return {
            "name": self.name,
            "type": self.type,
            "dosage": self.dosage,
            "price": self.price,
            "buy_link": self.buy_link,
            "description": self.description,
        }


# Disease and Medicine Database
DISEASES_AND_MEDICINES = {
    "apple___apple_scab": {
        "name": "Apple Scab",
        "plant": "Apple",
        "description": "Fungal disease causing olive-brown lesions on leaves and fruits",
        "symptoms": [
            "Olive-brown spots on leaves",
            "Velvety fungal growth",
            "Cracking and corking of fruit",
            "Premature leaf fall",
        ],
        "treatment": [
            "Remove infected leaves and fruits",
            "Apply fungicides during growing season",
            "Improve air circulation",
            "Avoid overhead watering",
        ],
        "prevention": [
            "Plant resistant varieties",
            "Clean up fallen leaves",
            "Prune for air circulation",
            "Apply preventive fungicides",
        ],
        "medicines": [
            Medicine(
                "Sulfur",
                "synthetic",
                "Apply every 7-14 days",
                150,
                "https://www.amazon.in/sulfur",
                "Effective preventive fungicide",
            ),
            Medicine(
                "Captan",
                "synthetic",
                "50-100 ppm spray",
                200,
                "https://www.amazon.in/captan",
                "Protectant fungicide",
            ),
            Medicine(
                "Neem Oil",
                "organic",
                "3-5% solution",
                120,
                "https://www.amazon.in/neem-oil",
                "Natural organic treatment",
            ),
            Medicine(
                "Copper Sulfate",
                "synthetic",
                "0.5-1% solution",
                180,
                "https://www.amazon.in/copper-sulfate",
                "Excellent fungicide",
            ),
        ],
    },
    "apple___black_rot": {
        "name": "Apple Black Rot",
        "plant": "Apple",
        "description": "Fungal disease causing dark lesions on fruit and branches",
        "symptoms": [
            "Dark brown to black circular lesions on fruit",
            "Concentric rings on fruit",
            "Cankers on branches",
            "Leaf spots",
        ],
        "treatment": [
            "Remove and destroy infected fruit",
            "Prune infected branches",
            "Apply fungicides",
            "Improve tree health",
        ],
        "prevention": [
            "Prune infected wood",
            "Sanitize pruning tools",
            "Apply preventive fungicides",
            "Maintain good hygiene",
        ],
        "medicines": [
            Medicine(
                "Mancozeb",
                "synthetic",
                "0.2% solution",
                220,
                "https://www.amazon.in/mancozeb",
                "Broad-spectrum fungicide",
            ),
            Medicine(
                "Bordeaux Mixture",
                "synthetic",
                "1% solution",
                160,
                "https://www.amazon.in/bordeaux",
                "Copper-based fungicide",
            ),
            Medicine(
                "Neem Oil",
                "organic",
                "3-5% solution",
                120,
                "https://www.amazon.in/neem-oil",
                "Natural treatment option",
            ),
        ],
    },
    "tomato___bacterial_spot": {
        "name": "Tomato Bacterial Spot",
        "plant": "Tomato",
        "description": "Bacterial disease causing dark spots on leaves and fruits",
        "symptoms": [
            "Small dark brown spots with yellow halos",
            "Spots on leaves, stems, and fruits",
            "Raised lesions on fruits",
            "Leaf yellowing and drop",
        ],
        "treatment": [
            "Remove infected plant parts",
            "Apply copper-based bactericides",
            "Avoid overhead watering",
            "Improve air circulation",
        ],
        "prevention": [
            "Use disease-free seeds",
            "Rotate crops annually",
            "Disinfect tools regularly",
            "Avoid working with wet plants",
        ],
        "medicines": [
            Medicine(
                "Copper Hydroxide",
                "synthetic",
                "0.5% solution",
                260,
                "https://www.amazon.in/copper-hydroxide",
                "Effective bactericide",
            ),
            Medicine(
                "Streptomycin",
                "synthetic",
                "200 ppm",
                320,
                "https://www.amazon.in/streptomycin",
                "Antibiotic treatment",
            ),
        ],
    },
    "tomato___leaf_mold": {
        "name": "Tomato Leaf Mold",
        "plant": "Tomato",
        "description": "Fungal disease with olive-green mold on leaf undersides",
        "symptoms": [
            "Pale green or yellow spots on upper leaf surface",
            "Olive-green to gray mold on underside",
            "Leaves curl and wither",
            "Reduced fruit production",
        ],
        "treatment": [
            "Increase ventilation",
            "Reduce humidity",
            "Remove infected leaves",
            "Apply fungicides",
        ],
        "prevention": [
            "Space plants properly",
            "Prune lower leaves",
            "Use resistant varieties",
            "Control greenhouse humidity",
        ],
        "medicines": [
            Medicine(
                "Chlorothalonil",
                "synthetic",
                "0.1% solution",
                240,
                "https://www.amazon.in/chlorothalonil",
                "Preventive fungicide",
            ),
            Medicine(
                "Sulfur Spray",
                "organic",
                "Weekly application",
                140,
                "https://www.amazon.in/sulfur-spray",
                "Organic control",
            ),
        ],
    },
    "tomato___early_blight": {
        "name": "Tomato Early Blight",
        "plant": "Tomato",
        "description": "Fungal disease causing brown spots with concentric rings on leaves",
        "symptoms": [
            "Brown spots with concentric rings (target-like)",
            "Yellow halo around spots",
            "Spots merge together",
            "Lower leaves affected first",
        ],
        "treatment": [
            "Remove infected leaves",
            "Improve air circulation",
            "Avoid wetting foliage",
            "Apply fungicides",
        ],
        "prevention": [
            "Mulch around base",
            "Space plants properly",
            "Avoid overhead irrigation",
            "Rotate crops",
        ],
        "medicines": [
            Medicine(
                "Chlorothalonil",
                "synthetic",
                "0.1% solution",
                240,
                "https://www.amazon.in/chlorothalonil",
                "Fungicide spray",
            ),
            Medicine(
                "Mancozeb",
                "synthetic",
                "0.2% solution",
                220,
                "https://www.amazon.in/mancozeb",
                "Preventive fungicide",
            ),
            Medicine(
                "Baking Soda Spray",
                "organic",
                "1 tbsp per liter water",
                50,
                "https://www.amazon.in/baking-soda",
                "Homemade natural treatment",
            ),
            Medicine(
                "Sulfur Dust",
                "organic",
                "Dust as needed",
                100,
                "https://www.amazon.in/sulfur-dust",
                "Organic alternative",
            ),
        ],
    },
    "tomato___late_blight": {
        "name": "Tomato Late Blight",
        "plant": "Tomato",
        "description": "Serious fungal disease causing water-soaked spots on leaves and fruits",
        "symptoms": [
            "Water-soaked spots on leaves",
            "Gray-white fungal growth on leaf underside",
            "Spots enlarge rapidly",
            "Entire plant may collapse",
        ],
        "treatment": [
            "Remove infected plant parts immediately",
            "Apply copper or sulfur fungicides",
            "Improve air circulation",
            "Avoid wetting plants",
        ],
        "prevention": [
            "Plant resistant varieties",
            "Mulch well",
            "Space plants properly",
            "Apply preventive fungicides",
        ],
        "medicines": [
            Medicine(
                "Copper Fungicide",
                "synthetic",
                "0.5-1% solution",
                280,
                "https://www.amazon.in/copper-fungicide",
                "Highly effective",
            ),
            Medicine(
                "Mancozeb",
                "synthetic",
                "0.2% solution",
                220,
                "https://www.amazon.in/mancozeb",
                "Broad-spectrum protection",
            ),
            Medicine(
                "Potassium Permanganate",
                "organic",
                "0.01% solution",
                180,
                "https://www.amazon.in/kpp",
                "Oxidizing fungicide",
            ),
        ],
    },
    "potato___late_blight": {
        "name": "Potato Late Blight",
        "plant": "Potato",
        "description": "Devastating fungal disease that can destroy entire crops",
        "symptoms": [
            "Water-soaked spots on leaves",
            "White fungal growth on leaf undersides",
            "Brown lesions on stems",
            "Tuber rot with brown discoloration",
        ],
        "treatment": [
            "Remove infected plants immediately",
            "Apply systemic fungicides",
            "Destroy infected tubers",
            "Improve drainage",
        ],
        "prevention": [
            "Plant certified disease-free seed",
            "Use resistant varieties",
            "Apply preventive fungicides",
            "Monitor weather conditions",
        ],
        "medicines": [
            Medicine(
                "Metalaxyl + Mancozeb",
                "synthetic",
                "0.25% solution",
                350,
                "https://www.amazon.in/metalaxyl-mancozeb",
                "Systemic + contact action",
            ),
            Medicine(
                "Copper Fungicide",
                "synthetic",
                "0.5% solution",
                280,
                "https://www.amazon.in/copper-fungicide",
                "Broad-spectrum protection",
            ),
        ],
    },
    "potato___early_blight": {
        "name": "Potato Early Blight",
        "plant": "Potato",
        "description": "Fungal disease with brown/black spots and concentric rings on leaves",
        "symptoms": [
            "Small brown/black spots",
            "Concentric ring patterns",
            "Yellow halo around lesions",
            "Lower leaves affected first",
        ],
        "treatment": [
            "Remove infected leaves",
            "Apply fungicides",
            "Ensure good drainage",
            "Space plants for air flow",
        ],
        "prevention": [
            "Rotate crops",
            "Plant certified seed",
            "Mulch well",
            "Water at base only",
        ],
        "medicines": [
            Medicine(
                "Mancozeb",
                "synthetic",
                "0.2% solution",
                220,
                "https://www.amazon.in/mancozeb",
                "Standard treatment",
            ),
            Medicine(
                "Chlorothalonil",
                "synthetic",
                "0.1% solution",
                240,
                "https://www.amazon.in/chlorothalonil",
                "Preventive fungicide",
            ),
            Medicine(
                "Neem Oil",
                "organic",
                "3-5% solution",
                120,
                "https://www.amazon.in/neem-oil",
                "Organic option",
            ),
        ],
    },
    "grape___black_rot": {
        "name": "Grape Black Rot",
        "plant": "Grape",
        "description": "Fungal disease causing fruit mummification",
        "symptoms": [
            "Circular tan spots on leaves",
            "Black pycnidia in lesion centers",
            "Brown rotted berries",
            "Shriveled mummified fruits",
        ],
        "treatment": [
            "Remove mummified berries",
            "Prune infected canes",
            "Apply fungicides",
            "Improve air circulation",
        ],
        "prevention": [
            "Sanitation of old fruit",
            "Prune for airflow",
            "Fungicide spray program",
            "Remove wild grape hosts",
        ],
        "medicines": [
            Medicine(
                "Mancozeb",
                "synthetic",
                "0.2% solution",
                220,
                "https://www.amazon.in/mancozeb",
                "Effective fungicide",
            ),
            Medicine(
                "Myclobutanil",
                "synthetic",
                "0.05% solution",
                380,
                "https://www.amazon.in/myclobutanil",
                "Systemic fungicide",
            ),
        ],
    },
    "corn_(maize)___common_rust": {
        "name": "Corn Common Rust",
        "plant": "Corn (Maize)",
        "description": "Fungal disease with rust-colored pustules",
        "symptoms": [
            "Circular to elongate rust-colored pustules",
            "Pustules on both leaf surfaces",
            "Leaves turn yellow and die",
            "Reduced yield",
        ],
        "treatment": [
            "Apply fungicides if severe",
            "Remove heavily infected plants",
            "Ensure adequate nutrition",
            "Monitor regularly",
        ],
        "prevention": [
            "Plant resistant hybrids",
            "Rotate crops",
            "Maintain plant vigor",
            "Early planting",
        ],
        "medicines": [
            Medicine(
                "Propiconazole",
                "synthetic",
                "0.1% solution",
                420,
                "https://www.amazon.in/propiconazole",
                "Systemic fungicide",
            ),
            Medicine(
                "Azoxystrobin",
                "synthetic",
                "0.15% solution",
                480,
                "https://www.amazon.in/azoxystrobin",
                "Broad-spectrum control",
            ),
        ],
    },
    "": {  # Healthy plants
        "name": "Healthy Plant",
        "plant": "General",
        "description": "Your plant appears to be healthy!",
        "symptoms": ["No visible symptoms of disease"],
        "treatment": ["Continue regular care and monitoring"],
        "prevention": [
            "Maintain proper watering",
            "Ensure good drainage",
            "Provide adequate sunlight",
            "Monitor regularly for pests",
        ],
        "medicines": [
            Medicine(
                "Neem Oil",
                "organic",
                "Monthly spray",
                120,
                "https://www.amazon.in/neem-oil",
                "Preventive maintenance",
            ),
            Medicine(
                "Seaweed Extract",
                "organic",
                "Monthly application",
                150,
                "https://www.amazon.in/seaweed",
                "Plant health booster",
            ),
        ],
    },
}


class DiseaseService:
    """Service for disease information and medicine recommendations"""

    @staticmethod
    def get_disease_info(disease_name: str) -> Optional[Dict]:
        """Get disease information by name"""
        # Normalize disease name for lookup
        normalized_name = disease_name.lower().replace(" ", "_")

        # Try exact match first
        if normalized_name in DISEASES_AND_MEDICINES:
            return DISEASES_AND_MEDICINES[normalized_name]

        # Try partial match
        for key, value in DISEASES_AND_MEDICINES.items():
            if key in normalized_name or normalized_name in key:
                return value

        # Return healthy plant info if not found
        if "healthy" in normalized_name:
            return DISEASES_AND_MEDICINES[""]

        # Default unknown disease
        return {
            "name": disease_name,
            "plant": "Unknown",
            "description": "Disease information not available",
            "symptoms": ["Consult a plant pathologist"],
            "treatment": ["Seek expert advice"],
            "prevention": ["Maintain plant health"],
            "medicines": [],
        }

    @staticmethod
    def get_medicines(disease_name: str) -> List[Dict]:
        """Get medicine recommendations for a disease"""
        disease_info = DiseaseService.get_disease_info(disease_name)
        if not disease_info or "medicines" not in disease_info:
            return []

        return [med.to_dict() for med in disease_info["medicines"]]

    @staticmethod
    def get_all_diseases() -> List[Dict]:
        """Get all available diseases"""
        diseases = []
        for key, value in DISEASES_AND_MEDICINES.items():
            if key:  # Skip empty key (healthy plants)
                diseases.append(
                    {
                        "name": value["name"],
                        "plant": value["plant"],
                        "description": value["description"],
                    }
                )
        return diseases
