# AI Model Setup Guide

PaisaLens uses on-device AI models for transaction categorization. This guide explains how the AI system works and can be configured.

## How AI Works in PaisaLens

### Local-First Inference

All AI processing happens in your browser:
- No transaction data leaves your device
- Models are downloaded once (optional)
- Categorization predictions are made locally
- Results are validated before use

### Supported Inference Engines

PaisaLens supports multiple inference backends:

1. **Transformers.js** (Primary)
   - Runs ONNX or TensorFlow.js models in browser
   - Supports WebGPU acceleration
   - Falls back to WebGL/WebAssembly

2. **ONNX Runtime Web** (Alternative)
   - Optimized for quantized models
   - Better performance on older devices

### Model Requirements

Models must:
- Be quantized (smaller, faster)
- Accept serialized transaction data as input
- Output valid JSON with category and confidence
- Have known security properties (checksums provided)

## Model Selection

### Default Model

PaisaLens ships with a lightweight model optimized for Indian transaction categories.

### Custom Models

Advanced users can:
1. Download alternative models
2. Point the app to model URLs
3. Override default model behavior

## Configuration Options

### AI Settings

| Setting | Description |
|---------|-------------|
| `aiEnabled` | Enable/disable AI categorization |
| `webgpuEnabled` | Use WebGPU acceleration when available |
| `modelPath` | Custom model location |
| `confidenceThreshold` | Minimum confidence for auto-categorization |

### When AI is Unavailable

If no model is installed or AI is disabled:
1. Rule-based categorization is used
2. Transactions are marked as "needs review"
3. Manual categorization prompts appear

## Model Files

Models are stored in IndexedDB under the `ai_models` store:
- `id`: Model identifier
- `path`: Local cache path
- `size`: Model size in bytes
- `quantized`: Whether model is quantized
- `lastUsed`: Last inference timestamp

## Security Notes

### Model Integrity
- Models are verified against known checksums
- Models from unknown sources are not trusted
- Always use models from official releases

### Data Flow
```
Transaction Data → Browser → AI Model → CSV/JSON Output
                      ↓
                Never leaves device
```

### Performance Considerations
- Large models may slow older devices
- WebGPU acceleration requires compatible hardware
- First inference includes model loading time

## Troubleshooting

### Model Not Loading

1. Check internet connection
2. Clear cached models in Privacy settings
3. Verify storage space available
4. Check browser compatibility

### AI Categorization Failing

1. Disable and re-enable AI in Settings
2. Verify model downloaded completely
3. Check console for error messages
4. Try rule-based-only mode

### Performance Issues

1. Enable/disable WebGPU in settings
2. Switch to a smaller model
3. Close other browser tabs
4. Restart browser

## Development

Model developers:
- Follow ONNX format specification
- Quantize to 8-bit for mobile compatibility
- Include test vectors and expected outputs
- Document input/output schemas