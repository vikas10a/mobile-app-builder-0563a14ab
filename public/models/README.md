# Biomass Prediction Model

This directory contains the TensorFlow.js model files for pasture biomass prediction.

## Model Structure

Place your converted TensorFlow.js model files here:
- `biomass-model/model.json` - Model architecture
- `biomass-model/group1-shard1of1.bin` - Model weights (may be multiple shards)

## Model Conversion

To convert a trained TensorFlow/Keras model to TensorFlow.js format:

```bash
# Install tensorflowjs converter
pip install tensorflowjs

# Convert Keras model
tensorflowjs_converter \
  --input_format=keras \
  --output_format=tfjs_layers_model \
  /path/to/keras/model.h5 \
  ./public/models/biomass-model/

# Convert TensorFlow SavedModel
tensorflowjs_converter \
  --input_format=tf_saved_model \
  --output_format=tfjs_layers_model \
  --signature_name=serving_default \
  --saved_model_tags=serve \
  /path/to/saved_model/ \
  ./public/models/biomass-model/
```

## Model Quantization

For better PWA performance, quantize the model:

```bash
# 16-bit quantization (recommended)
tensorflowjs_converter \
  --input_format=keras \
  --output_format=tfjs_layers_model \
  --quantize_uint16='*' \
  /path/to/keras/model.h5 \
  ./public/models/biomass-model/

# 8-bit quantization (smaller but less accurate)
tensorflowjs_converter \
  --input_format=keras \
  --output_format=tfjs_layers_model \
  --quantize_uint8='*' \
  /path/to/keras/model.h5 \
  ./public/models/biomass-model/
```

## Model Requirements

The model should:
- Accept input: 224x224x3 RGB image tensor (normalized 0-1)
- Output: Array of 5 values [dry_green_g, dry_dead_g, dry_clover_g, gdm_g, dry_total_g]

## Current Status

⚠️ **Demo Mode**: Currently using mock predictions. Replace with your trained model files to enable real predictions.
