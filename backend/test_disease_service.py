#!/usr/bin/env python
"""Test DiseaseService"""

from app.services.disease import DiseaseService

test_disease = 'Tomato___Early_blight'
print(f'Testing DiseaseService with: {test_disease}')

try:
    disease_info = DiseaseService.get_disease_info(test_disease)
    print(f'✅ Disease info: {disease_info}')
except Exception as e:
    print(f'❌ Error in get_disease_info: {e}')
    import traceback
    traceback.print_exc()

try:
    medicines = DiseaseService.get_medicines(test_disease)
    print(f'✅ Medicines returned: {type(medicines).__name__}')
    if isinstance(medicines, list):
        print(f'   Count: {len(medicines)}')
        if len(medicines) > 0:
            print(f'   First: {medicines[0]}')
except Exception as e:
    print(f'❌ Error in get_medicines: {e}')
    import traceback
    traceback.print_exc()
