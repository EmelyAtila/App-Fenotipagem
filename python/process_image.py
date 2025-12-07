"""
Wrapper script for phenotyping image processing
Accepts image path as argument and returns JSON results
"""

import sys
import json
from image_processor import PlantPhenotyping
from report_agent import ReportAgent

def process_single_image(image_path: str, generate_report: bool = True, selected_features: dict = None):
    """
    Process a single image and return results as JSON
    selected_features: dict with keys: morphological, color, texture, health, elementCount
    """
    try:
        # Initialize processor
        processor = PlantPhenotyping(image_path)
        
        # Default: extract all features
        if selected_features is None:
            selected_features = {
                "morphological": True,
                "color": True,
                "texture": True,
                "health": True,
                "elementCount": True
            }
        
        # Extract features based on selection
        features = {}
        
        # Always do segmentation first
        processor.segment_plant()
        
        if selected_features.get("morphological", True):
            # Extract basic morphological features
            if processor.mask is None:
                processor.segment_plant()
            
            contours, _ = processor.cv2.findContours(processor.mask, processor.cv2.RETR_EXTERNAL, processor.cv2.CHAIN_APPROX_SIMPLE)
            if contours:
                largest_contour = max(contours, key=processor.cv2.contourArea)
                leaf_area = processor.cv2.countNonZero(processor.mask)
                perimeter = processor.cv2.arcLength(largest_contour, True)
                
                features['area_foliar_pixels'] = int(leaf_area)
                features['perimetro'] = float(perimeter)
                
                if perimeter > 0:
                    compactness = (4 * processor.np.pi * leaf_area) / (perimeter ** 2)
                    features['compacidade'] = float(compactness)
                
                x, y, w, h = processor.cv2.boundingRect(largest_contour)
                features['largura'] = int(w)
                features['altura'] = int(h)
                features['aspect_ratio'] = float(h / w) if w > 0 else 0
                
                hull = processor.cv2.convexHull(largest_contour)
                hull_area = processor.cv2.contourArea(hull)
                features["area_convexa"] = float(hull_area)
                
                if hull_area > 0:
                    solidity = leaf_area / hull_area
                    features['solidez'] = float(solidity)
        
        if selected_features.get("color", True):
            color_features = processor._extract_color_features()
            features.update(color_features)
        
        if selected_features.get("texture", True):
            texture_features = processor._extract_texture_features()
            features.update(texture_features)
        
        if selected_features.get("health", True):
            health_features = processor._extract_health_features()
            features.update(health_features)
        
        if selected_features.get("elementCount", True):
            count_features = processor._count_elements()
            features.update(count_features)
        
        # Generate AI report if requested
        ai_report = None
        if generate_report:
            agent = ReportAgent()
            ai_report = agent.analyze_single_plant(features)
        
        # Return results
        result = {
            "success": True,
            "features": features,
            "ai_report": ai_report
        }
        
        return result
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "Image path required"}))
        sys.exit(1)
    
    image_path = sys.argv[1]
    generate_report = len(sys.argv) > 2 and sys.argv[2] == "--report"
    
    # Parse feature selection if provided
    selected_features = None
    if len(sys.argv) > 3:
        try:
            selected_features = json.loads(sys.argv[3])
        except:
            pass
    
    result = process_single_image(image_path, generate_report, selected_features)
    print(json.dumps(result, ensure_ascii=False))
