import os

target_dir = r"e:\First_App-mode - Copy\src"

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    # 1. Global state renaming string literals
    new_content = new_content.replace("'pending'", "'Pending'")
    new_content = new_content.replace('"pending"', "'Pending'")
    new_content = new_content.replace("'in-progress'", "'In Review'")
    new_content = new_content.replace('"in-progress"', "'In Review'")
    new_content = new_content.replace("'resolved'", "'Resolved'")
    new_content = new_content.replace('"resolved"', "'Resolved'")
    
    # 2. Fix the explicit types that were replaced to include Dispatched
    new_content = new_content.replace(
        "type ComplaintStatus = 'Pending' | 'In Review' | 'Resolved';", 
        "type ComplaintStatus = 'Pending' | 'In Review' | 'Dispatched' | 'Resolved';"
    )
    new_content = new_content.replace(
        "type StatusKey = 'Pending' | 'In Review' | 'Resolved';", 
        "type StatusKey = 'Pending' | 'In Review' | 'Dispatched' | 'Resolved';"
    )
    
    # TrackStatus.tsx specific
    if "statusConfig: Record<StatusKey" in new_content and "'Dispatched':" not in new_content:
        new_content = new_content.replace(
            "'Resolved': {", 
            "'Dispatched': {\n        label: 'Dispatched',\n        color: 'bg-blue-900/50 text-blue-400 border-blue-700',\n        icon: Clock,\n        dot: 'bg-blue-500',\n        line: 'border-blue-800',\n    },\n    'Resolved': {"
        )
    
    new_content = new_content.replace(
        "['Pending', 'In Review', 'Resolved'].map", 
        "['Pending', 'In Review', 'Dispatched', 'Resolved'].map"
    )
    new_content = new_content.replace(
        "steps = ['Pending', 'In Review', 'Resolved']", 
        "steps = ['Pending', 'In Review', 'Dispatched', 'Resolved']"
    )
    new_content = new_content.replace(
        "stepLabel = stepStatus === 'Pending' ? 'Submitted' : stepStatus === 'In Review' ? 'Accepted / In Progress' : 'Resolved';", 
        "stepLabel = stepStatus === 'Pending' ? 'Submitted' : stepStatus === 'In Review' ? 'In Review' : stepStatus === 'Dispatched' ? 'Dispatched' : 'Resolved';"
    )
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated {filepath}")

for root, dirs, files in os.walk(target_dir):
    for file in files:
        if file.endswith(('.ts', '.tsx')):
            process_file(os.path.join(root, file))
