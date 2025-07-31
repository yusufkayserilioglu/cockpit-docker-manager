#!/bin/bash

PROJECT_DIR="/home/aselsan/Desktop/cockpit-docker-update/vue-container-manager"
DIST_DIR="/home/aselsan/Desktop/cockpit-docker-update/vue-container-manager/dist"
TARGET_DIR="/usr/share/cockpit/dockerx"

# Renkler
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}MediaX Otomatik Build Script Başlatıldı${NC}"
echo "Proje: $PROJECT_DIR"
echo "Hedef: $TARGET_DIR"
echo ""

# Gerekli kontroller
if [ ! -d "$PROJECT_DIR" ]; then
    echo -e "${RED}HATA: Proje dizini bulunamadı!${NC}"
    exit 1
fi

if [ ! -d "$PROJECT_DIR/src" ]; then
    echo -e "${RED}HATA: src klasörü bulunamadı!${NC}"
    exit 1
fi

# inotify-tools kontrolü
if ! command -v inotifywait &> /dev/null; then
    echo -e "${RED}inotify-tools yüklü değil. Yüklemek için:${NC}"
    echo "sudo apt install inotify-tools"
    exit 1
fi

# Build ve kopyalama fonksiyonu
do_build_and_copy() {
    echo -e "${YELLOW}$(date '+%H:%M:%S') - Değişiklik algılandı, build başlıyor...${NC}"
    
    # Proje dizinine git
    cd "$PROJECT_DIR" || exit 1
    
    # Build yap
    npm run build
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}Build başarılı!${NC}"
        
        # dist klasörü kontrol et
        if [ -d "$DIST_DIR" ]; then
            echo -e "${YELLOW}Dosyalar kopyalanıyor...${NC}"
            
            # Direkt kopyala
            sudo cp -r "$DIST_DIR"/* "$TARGET_DIR/"
            
            if [ $? -eq 0 ]; then
                echo -e "${GREEN}✓ Dosyalar başarıyla kopyalandı!${NC}"
            else
                echo -e "${RED}✗ Kopyalama hatası!${NC}"
            fi
        else
            echo -e "${RED}✗ dist klasörü bulunamadı!${NC}"
        fi
    else
        echo -e "${RED}✗ Build hatası!${NC}"
    fi
    
    echo "-------------------"
}

# İlk kez build al
echo -e "${YELLOW}İlk build işlemi...${NC}"
do_build_and_copy

# src klasörünü sürekli izle
echo -e "${GREEN}src klasörü izleniyor... (Çıkmak için Ctrl+C)${NC}"
echo ""

inotifywait -m -r -e modify,create,delete,move "$PROJECT_DIR/src" --format '%w%f %e' | while read file event; do
    # Geçici dosyaları filtrele
    if [[ "$file" == *".tmp"* ]] || [[ "$file" == *"~"* ]] || [[ "$file" == *".swp"* ]]; then
        continue
    fi
    
    do_build_and_copy
done